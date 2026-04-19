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

<script>
import { mapGetters, mapState } from 'vuex';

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

const COMPONENTS = {
    metricSelector: 'metricSelector',
    metricName: 'metricName',
    teamMembers: 'teamMembers',
    filters: 'filters',
    customMetricsMenu: 'customMetricsMenu'
};

export default {
    name: 'Alerting',
    components: {
        CustomMetricsMenu,
        Filters,
        MetricSelector,
        MetricName,
        TeamMembers,
        DeleteConfirmation,
        Paywall
    },
    data() {
        return {
            COMPONENTS,
            EDIT_ACTIONS,
            currentComponent: null,
            previousComponent: null,
            isNew: true,
            showDeleteModal: false,
            customMetric: null,
            showPaywall: false,
            metrics: [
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
            ]
        };
    },
    computed: {
        ...mapGetters('team', { teamMembers: 'getAllTeamMembers', firstTeam: 'firstTeam' }),
        ...mapState('user', ['user']),
        ...mapState('alerting', ['customMetrics']),
        ...mapGetters(['isMobileOrTablet']),
        isTeam() {
            const isTeam = this.user.client.hasActiveSubscription && (this.firstTeam?.members.length !== 0 || this.firstTeam?.invitations.length !== 0);
            return isTeam;
        },
        noCustomMetrics() {
            return this.customMetrics.length === 0;
        },
        metricFilters() {
            return (this.customMetric?.queryParams ? this.customMetric?.getParsedFilters() : null) ?? {};
        },
        teamParams() {
            const usersIds = this.metricFilters.usersFilter?.value ?? [];
            return this.teamMembers.filter((f) => usersIds.includes(f.googleUserId));
        }
    },
    watch: {
        currentComponent: {
            handler() {
                const step = COMPONENTS[this.currentComponent];
                if (step) this.$router.push({ name: this.$route.name, params: this.$route.params, query: { step } });
            },
            immediate: true
        },
        customMetrics() {
            if (this.customMetrics.length === 0) {
                this.currentComponent = COMPONENTS.metricSelector;
            }
        }
    },
    beforeMount() {
        this.$bus.on(this.$bus.events.alertingEditAction, this.editAction);
        this.$bus.on(this.$bus.events.openAlertingMenu, this.openMenu);
    },
    beforeUnmount() {
        this.$bus.off(this.$bus.events.alertingEditAction, this.editAction);
        this.$bus.off(this.$bus.events.openAlertingMenu, this.openMenu);
    },
    mounted() {
        if (this.user.permissions(this.$em.constants.USER_PERMISSIONS.canAlerting)) {
            if (this.$route.params.action) {
                this.resetCustomMetric();
                this.editAction(this.$route.params);
            } else {
                if (this.noCustomMetrics) this.currentComponent = COMPONENTS.metricSelector;
                else this.currentComponent = COMPONENTS.customMetricsMenu;
                if (!this.user.permissions(this.$em.constants.USER_PERMISSIONS.canAlerting)) {
                    this.$router.push({
                        name: PAGE_NAMES.report
                    });
                }
                this.resetCustomMetric();
            }
            if (!this.previousComponent) this.previousComponent = COMPONENTS.customMetricsMenu;
        } else this.showPaywall = true;
    },
    methods: {
        resetCustomMetric() {
            this.customMetric = new CustomMetric({ id: null, name: null, baseMetric: '', queryParams: null, slug: null, modified: null });
        },
        onMetricSelected(metric) {
            this.$set(this.customMetric, 'baseMetric', metric);
            if (this.isNew) {
                this.currentComponent = COMPONENTS.metricName;
            } else this.saveAndGoToMetric();
        },
        onCustomName(name) {
            this.$set(this.customMetric, 'name', name);
            if (this.isNew) {
                if (this.isTeam) this.currentComponent = COMPONENTS.teamMembers;
                else this.currentComponent = COMPONENTS.filters;
            } else this.saveAndGoToMetric();
        },
        onTeamMembers(teamMembers) {
            const queryParams = {
                ...(this.customMetric.queryParams ?? {}),
                'user_ids': teamMembers.map((member) => member.googleUserId).join(',')
            };
            this.$set(this.customMetric, 'queryParams', queryParams);
            if (this.isNew) {
                this.currentComponent = COMPONENTS.filters;
            } else this.saveAndGoToMetric();
        },
        onFilters(filters) {
            const paramsTemp = [];
            filters.forEach((f) => {
                const [key, value] = f.bqiSerialize().split('=');
                paramsTemp.push({ [key]: value });
            });
            const queryParams = FilterUtils.serializeParams(paramsTemp).reduce((acc, el) => Object.assign({}, acc, el), {});
            // eslint-disable-next-line camelcase
            if (this.customMetric?.queryParams?.user_ids) {
                // eslint-disable-next-line camelcase
                queryParams.user_ids = this.customMetric.queryParams.user_ids;
            }
            this.$set(this.customMetric, 'queryParams', queryParams);
            this.saveAndGoToMetric();
        },
        saveMetric() {
            return this.$store.dispatch('alerting/setCustomMetric', this.customMetric);
        },
        saveAndGoToMetric() {
            this.saveMetric().then(() => {
                let metric;
                if (this.$route.params.customMetric) {
                    metric = this.customMetrics.find((c) => c.id === this.$route.params.customMetric.id);
                } else {
                    metric = this.customMetrics.find((c) => c.name === this.customMetric.name);
                }
                this.resetCustomMetric();
                if (metric) this.$router.push({ name: PAGE_NAMES.customMetric, params: { customMetric: metric.slug } });
                else this.$router.push({ name: PAGE_NAMES.customMetrics });
            });
        },
        onCreateNewMetric() {
            this.resetCustomMetric();
            this.isNew = true;
            this.currentComponent = COMPONENTS.metricSelector;
        },
        onBackStep() {
            if (this.$route.params.customMetric) {
                this.$router.push({ name: PAGE_NAMES.customMetric, params: { customMetric: this.$route.params.customMetric.slug } });
            } else {
                this.currentComponent = this.previousComponent;
            }
        },
        setPrevious(val) {
            if (!this.isTeam && val === 'teamMembers') this.previousComponent = COMPONENTS.metricName;
            else this.previousComponent = COMPONENTS[val];
        },
        capitalized(metricName) {
            if (metricName === null) {
                Log.error(new Error('Custom Metric should not be empty'), { customMetric: this.customMetric });
                return null;
            } else {
                return metricName[0].toUpperCase() + metricName.slice(1);
            }
        },
        editAction(menuOption) {
            if (menuOption.action === this.EDIT_ACTIONS.create) {
                this.onCreateNewMetric();
            } else if (menuOption.action === this.EDIT_ACTIONS.duplicate) {
                const duplicatedCustomMetric = { ...menuOption.customMetric };
                delete duplicatedCustomMetric.id;
                duplicatedCustomMetric.name = getDuplicatedName(duplicatedCustomMetric, this.customMetrics);
                this.$store.dispatch('alerting/setCustomMetric', duplicatedCustomMetric);
                this.previousComponent = COMPONENTS.customMetricsMenu;
                this.currentComponent = COMPONENTS.customMetricsMenu;
            } else if (menuOption.action === this.EDIT_ACTIONS.delete) {
                this.showDeleteModal = true;
                this.customMetric = menuOption.customMetric;
            } else {
                this.isNew = false;
                this.customMetric = menuOption.customMetric;
                this.previousComponent = COMPONENTS.customMetricsMenu;
                this.currentComponent = COMPONENTS[menuOption.action];
            }
        },
        onDeleteConfirm() {
            this.$store.dispatch('alerting/deleteCustomMetric', this.customMetric);
            this.resetCustomMetric();
        },
        closeDeleteConfirm() {
            this.showDeleteModal = false;
            this.openMenu();
        },
        onHelpCenter() {
            window.dataLayer.push({
                event: 'alertingHelpCenter'
            });
        },
        openMenu() {
            this.previousComponent = COMPONENTS.customMetricsMenu;
            this.currentComponent = COMPONENTS.customMetricsMenu;
        }
    }
};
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
