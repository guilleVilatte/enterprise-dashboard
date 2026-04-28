<template>
    <div class="h-full" :class="{ 'mx-3 h-full flex flex-col': !showPaywall }">
        <section v-if="showPaywall" class="section paywall"><paywall class="mb-10"></paywall></section>
        <div v-else>
            <delete-confirmation
                v-if="showDeleteModal"
                :title="`Are you sure you want to delete ${customMetric.name} ?`"
                :subtitle="'All notifications and accompanying configurations for this Custom Metric will also be permanently deleted.'"
                @confirm="onDeleteConfirm"
                @close-confirm="closeDeleteConfirm()"
            ></delete-confirmation>
            <div id="alerting" class="inter">
                <metric-selector
                    v-if="currentComponent === COMPONENTS.metricSelector"
                    :metrics="metrics"
                    :show-popup="noCustomMetrics && !isMobileOrTablet"
                    @metric-selected="onMetricSelected"
                    @back="onBackStep"
                    @set-previous="setPrevious"
                ></metric-selector>
                <metric-name
                    v-else-if="currentComponent === COMPONENTS.metricName"
                    :is-team="isTeam"
                    :metric="customMetric"
                    @name="onCustomName"
                    @back="onBackStep"
                    @set-previous="setPrevious"
                ></metric-name>
                <team-members
                    v-else-if="currentComponent === COMPONENTS.teamMembers"
                    :team-members="teamMembers"
                    :team-params="teamParams"
                    :metric-name="capitalized(customMetric.name)"
                    @team-members="onTeamMembers"
                    @back="onBackStep"
                    @set-previous="setPrevious"
                ></team-members>
                <filters
                    v-else-if="currentComponent === COMPONENTS.filters"
                    :filter-params="metricFilters.advancedFilters"
                    :metric-name="capitalized(customMetric.name)"
                    @filters="onFilters"
                    @back="onBackStep"
                    @set-previous="setPrevious"
                ></filters>
                <custom-metrics-menu
                    v-else-if="currentComponent === COMPONENTS.customMetricsMenu"
                    :class="{ 'px-0': isMobileOrTablet }"
                    :metric="customMetric.baseMetric"
                    @create-new-metric="onCreateNewMetric"
                ></custom-metrics-menu>
            </div>
        </div>
        <div class="bottom-bar md:w-full md:mx-4 mt-auto mb-4 shadow text-sm md:text-base" :class="!isMobileOrTablet ? 'px-8 py-6' : 'p-4'">
            <p>
                You can find out more about Custom Metrics in our<a
                    href="https://help.emailmeter.com/en/article/custom-metrics-notifications-1kyuq0g"
                    target="_blank"
                    class="ml-1 has-text-weight-bold"
                    @click="onHelpCenter"
                    >Help Center</a
                >
            </p>
        </div>
    </div>
</template>

<script setup>
import { computed, getCurrentInstance, onBeforeMount, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useStore } from 'vuex';

import { BASE_METRICS, CustomMetric, getDuplicatedName } from '../api/parsers/alerting_parser';
import CustomMetricsMenu from '../components/alerting/custom_metrics_menu.vue';
import DeleteConfirmation from '../components/alerting/modals/delete_confirmation.vue';
import { EDIT_ACTIONS } from '../components/alerting/setup/alerting_constants.js';
import Filters from '../components/alerting/setup/filters.vue';
import MetricName from '../components/alerting/setup/metric_name.vue';
import MetricSelector from '../components/alerting/setup/metric_selector.vue';
import TeamMembers from '../components/alerting/setup/team_members.vue';
import Paywall from '../components/paywall/custom_metrics.vue';
import FilterUtils from '../models/filters/filter_utils';
import PAGE_NAMES from '../router/pages';
import Log from '../utils/log';

const store = useStore();
const route = useRoute();
const router = useRouter();
const instance = getCurrentInstance();
const em = instance?.proxy?.$em;
const bus = instance?.proxy?.$bus;

const COMPONENTS = {
    metricSelector: 'metricSelector',
    metricName: 'metricName',
    teamMembers: 'teamMembers',
    filters: 'filters',
    customMetricsMenu: 'customMetricsMenu'
};

const currentComponent = ref(null);
const previousComponent = ref(null);
const isNew = ref(true);
const showDeleteModal = ref(false);
const customMetric = ref(null);
const showPaywall = ref(false);
const metrics = [
    {
        name: 'Messages Received',
        metric: BASE_METRICS.totalReceivedEmails.bqiName,
        disabled: false,
        new: false,
        html:
            // eslint-disable-next-line max-len
            '<b>Keep track of your incoming emails.</b> This is where your workload comes in, and is often the best indication of how busy you are at any one time. Set alerts for when things are getting too much, or set yourself goals for reducing and unsubscribing.'
    },
    {
        name: 'Messages Sent',
        metric: BASE_METRICS.totalSentEmails.bqiName,
        disabled: false,
        new: true,
        html:
            // eslint-disable-next-line max-len
            '<b>Measure your productivity.</b> Sent emails are a good indication of how many people you and your team are communicating with and of your outbound workload. Set alerts to make sure you’re keeping in touch with the right people, or that prospecting targets are being met.'
    },
    {
        name: 'Average Response Time',
        metric: BASE_METRICS.averageResponseTime.bqiName,
        disabled: false,
        new: true,
        html:
            // eslint-disable-next-line max-len
            '<b>Track your Average Response Times.</b> Understand how long you and your team take to reply to inbound emails, and if your workload is affecting your response time. Set alerts to be informed if replies are getting too slow, so you can take action and stay within your SLAs.'
    }
];

const teamMembers = computed(() => store.getters['team/getAllTeamMembers']);
const firstTeam = computed(() => store.getters['team/firstTeam']);
const user = computed(() => store.state.user.user);
const customMetrics = computed(() => store.state.alerting.customMetrics);
const isMobileOrTablet = computed(() => store.getters.isMobileOrTablet);
const isTeam = computed(() => user.value.client.hasActiveSubscription && (firstTeam.value?.members.length !== 0 || firstTeam.value?.invitations.length !== 0));
const noCustomMetrics = computed(() => customMetrics.value.length === 0);
const metricFilters = computed(() => (customMetric.value?.queryParams ? customMetric.value?.getParsedFilters() : null) ?? {});
const teamParams = computed(() => {
    const usersIds = metricFilters.value.usersFilter?.value ?? [];
    return teamMembers.value.filter((f) => usersIds.includes(f.googleUserId));
});

watch(
    currentComponent,
    () => {
        const step = COMPONENTS[currentComponent.value];
        if (step) router.push({ name: route.name, params: route.params, query: { step } });
    },
    { immediate: true }
);

watch(customMetrics, () => {
    if (customMetrics.value.length === 0) {
        currentComponent.value = COMPONENTS.metricSelector;
    }
});

onBeforeMount(() => {
    bus.on(bus.events.alertingEditAction, editAction);
    bus.on(bus.events.openAlertingMenu, openMenu);
});

onBeforeUnmount(() => {
    bus.off(bus.events.alertingEditAction, editAction);
    bus.off(bus.events.openAlertingMenu, openMenu);
});

onMounted(() => {
    if (user.value.permissions(em.constants.USER_PERMISSIONS.canAlerting)) {
        if (route.params.action) {
            resetCustomMetric();
            editAction(route.params);
        } else {
            if (noCustomMetrics.value) currentComponent.value = COMPONENTS.metricSelector;
            else currentComponent.value = COMPONENTS.customMetricsMenu;
            if (!user.value.permissions(em.constants.USER_PERMISSIONS.canAlerting)) {
                router.push({
                    name: PAGE_NAMES.report
                });
            }
            resetCustomMetric();
        }
        if (!previousComponent.value) previousComponent.value = COMPONENTS.customMetricsMenu;
    } else showPaywall.value = true;
});

function resetCustomMetric() {
    customMetric.value = new CustomMetric({ id: null, name: null, baseMetric: '', queryParams: null, slug: null, modified: null });
}

function onMetricSelected(metric) {
    customMetric.value.baseMetric = metric;
    if (isNew.value) {
        currentComponent.value = COMPONENTS.metricName;
    } else saveAndGoToMetric();
}

function onCustomName(name) {
    customMetric.value.name = name;
    if (isNew.value) {
        if (isTeam.value) currentComponent.value = COMPONENTS.teamMembers;
        else currentComponent.value = COMPONENTS.filters;
    } else saveAndGoToMetric();
}

function onTeamMembers(nextTeamMembers) {
    const queryParams = {
        ...(customMetric.value.queryParams ?? {}),
        user_ids: nextTeamMembers.map((member) => member.googleUserId).join(',')
    };
    customMetric.value.queryParams = queryParams;
    if (isNew.value) {
        currentComponent.value = COMPONENTS.filters;
    } else saveAndGoToMetric();
}

function onFilters(filters) {
    const paramsTemp = [];
    filters.forEach((f) => {
        const [key, value] = f.bqiSerialize().split('=');
        paramsTemp.push({ [key]: value });
    });
    const queryParams = FilterUtils.serializeParams(paramsTemp).reduce((acc, el) => Object.assign({}, acc, el), {});
    // eslint-disable-next-line camelcase
    if (customMetric.value?.queryParams?.user_ids) {
        // eslint-disable-next-line camelcase
        queryParams.user_ids = customMetric.value.queryParams.user_ids;
    }
    customMetric.value.queryParams = queryParams;
    saveAndGoToMetric();
}

function saveMetric() {
    return store.dispatch('alerting/setCustomMetric', customMetric.value);
}

function saveAndGoToMetric() {
    saveMetric().then(() => {
        let metric;
        if (route.params.customMetric) {
            metric = customMetrics.value.find((c) => c.id === route.params.customMetric.id);
        } else {
            metric = customMetrics.value.find((c) => c.name === customMetric.value.name);
        }
        resetCustomMetric();
        if (metric) router.push({ name: PAGE_NAMES.customMetric, params: { customMetric: metric.slug } });
        else router.push({ name: PAGE_NAMES.customMetrics });
    });
}

function onCreateNewMetric() {
    resetCustomMetric();
    isNew.value = true;
    currentComponent.value = COMPONENTS.metricSelector;
}

function onBackStep() {
    if (route.params.customMetric) {
        router.push({ name: PAGE_NAMES.customMetric, params: { customMetric: route.params.customMetric.slug } });
    } else {
        currentComponent.value = previousComponent.value;
    }
}

function setPrevious(val) {
    if (!isTeam.value && val === 'teamMembers') previousComponent.value = COMPONENTS.metricName;
    else previousComponent.value = COMPONENTS[val];
}

function capitalized(metricName) {
    if (metricName === null) {
        Log.error(new Error('Custom Metric should not be empty'), { customMetric: customMetric.value });
        return null;
    } else {
        return metricName[0].toUpperCase() + metricName.slice(1);
    }
}

function editAction(menuOption) {
    if (menuOption.action === EDIT_ACTIONS.create) {
        onCreateNewMetric();
    } else if (menuOption.action === EDIT_ACTIONS.duplicate) {
        const duplicatedCustomMetric = { ...menuOption.customMetric };
        delete duplicatedCustomMetric.id;
        duplicatedCustomMetric.name = getDuplicatedName(duplicatedCustomMetric, customMetrics.value);
        store.dispatch('alerting/setCustomMetric', duplicatedCustomMetric);
        previousComponent.value = COMPONENTS.customMetricsMenu;
        currentComponent.value = COMPONENTS.customMetricsMenu;
    } else if (menuOption.action === EDIT_ACTIONS.delete) {
        showDeleteModal.value = true;
        customMetric.value = menuOption.customMetric;
    } else {
        isNew.value = false;
        customMetric.value = menuOption.customMetric;
        previousComponent.value = COMPONENTS.customMetricsMenu;
        currentComponent.value = COMPONENTS[menuOption.action];
    }
}

function onDeleteConfirm() {
    store.dispatch('alerting/deleteCustomMetric', customMetric.value);
    resetCustomMetric();
}

function closeDeleteConfirm() {
    showDeleteModal.value = false;
    openMenu();
}

function onHelpCenter() {
    window.dataLayer.push({
        event: 'alertingHelpCenter'
    });
}

function openMenu() {
    previousComponent.value = COMPONENTS.customMetricsMenu;
    currentComponent.value = COMPONENTS.customMetricsMenu;
}

void TeamMembers;
</script>

<style lang="scss" scoped>
::v-deep {
    $gray-100: #f9fafb;
    $gray-200: #f3f4f6;
    $gray-300: #e7eaee;
    $gray-500: #acb5c3;
    $gray-600: #7b838e;
    $gray-900: #1d1e20;
    $sb-200: #abd0fd;
    $sb-500: #2e72f3;

    & .has-background-gray-100 {
        background-color: $gray-100;
    }

    & .border-sb-200 {
        border-color: $sb-200;
    }

    & .has-text-gray-900 {
        color: $gray-900;
    }

    & .has-background-gray-100 {
        background-color: $gray-100;
    }

    & .has-background-gray-300 {
        background-color: $gray-300;
    }

    & .has-background-sb-500 {
        background-color: $sb-500;
    }

    & .border-gray-200 {
        border-color: $gray-200;
    }

    & .border-gray-600 {
        border-color: $gray-600;
    }

    & .text-gray-500 {
        color: $gray-500;
    }
}

.inter {
    font-family: 'Inter', sans-serif !important;
}

.bottom-bar {
    background-color: #f3f4f6;
    border: 1px solid #f9fafb;
}
.paywall {
    height: 92%;
}
</style>
