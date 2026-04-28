<template>
    <div class="is-flex flex-col flex-1">
        <trials-top-bar v-if="user.isTrial"></trials-top-bar>
        <report-navigation v-if="!hideReportNav"></report-navigation>
        <invite-friends-popup v-if="showInviteFriendsPopup" :starts-open="!$waffle.switch_is_active('yearly_report_2020')" class="invite-friends"></invite-friends-popup>
        <section v-if="showCustomReportsPaywall" id="custom-report-paywall" class="section">
            <paywall-screen title="Would you like to create a Custom Report?" :illustration="illustrationPaywall"></paywall-screen>
        </section>
        <card-batch-loading v-else-if="showPremiumBatch"></card-batch-loading>
        <report-content v-else></report-content>
    </div>
</template>

<script setup>
import { computed, getCurrentInstance, onBeforeMount, ref } from 'vue';
import { onBeforeRouteUpdate, useRoute, useRouter } from 'vue-router';
import { useStore } from 'vuex';

import illustrationCustomReportPaywall from '../../resources/static/images/illustration_custom_report_paywall.svg';
import TrialsTopBar from '../components/base/trial_topbar.vue';
import PaywallScreen from '../components/paywall/paywall_screen.vue';
import InviteFriendsPopup from '../components/referral/invite_friends_popup.vue';
import CardBatchLoading from '../components/report/card_batch_loading.vue';
import ReportContent from '../components/report/report_content.vue';
import ReportNavigation from '../components/report/report_navigation.vue';
import FilterUtils from '../models/filters/filter_utils';
import METRIC_TYPE from '../models/metric_type';
import dateHelpers from '../utils/date_helpers';

const store = useStore();
const route = useRoute();
const router = useRouter();
const instance = getCurrentInstance();
const em = instance?.proxy?.$em;
const waffle = instance?.proxy?.$waffle;

const showCustomReportsPaywall = ref(false);
const showInviteFriendsPopup = ref(false);
const illustrationPaywall = illustrationCustomReportPaywall;

const premiumBatch = computed(() => store.getters['batch/premiumBatch']);
const user = computed(() => store.state.user.user);
const isTeam = computed(() => store.getters['user/isTeam']);
const isPro = computed(() => store.getters['billing/isPro']);
const pathToFilteredPath = computed(() => store.getters['filter/pathToFilteredPath']);

const showPremiumBatch = computed(() => route.path === em.constants.PAGE_PATHS.custom && premiumBatch.value && !premiumBatch.value.isComplete());
const hideReportNav = computed(() => isPro.value || isTeam.value || user.value.isTrial || user.value.isTeamMember);

function setWeeklyDefault() {
    const timestampTo = store.state.filter.dataSpan.timestampTo;
    const selectedWeek = dateHelpers.getLastPeriod(timestampTo, 'week');
    const dateFilter = dateHelpers.getPeriodSpan(selectedWeek, 'week');

    if (!store.state.filter.filters[em.constants.PAGE_PATHS.weekly]) store.commit('filter/setPageFilters', { page: em.constants.PAGE_PATHS.weekly, filters: { dateFilter } });
}

function setMonthlyDefault() {
    const timestampTo = store.state.filter.dataSpan.timestampTo;
    const selectedMonth = dateHelpers.getLastPeriod(timestampTo, 'month');
    const dateFilter = dateHelpers.getPeriodSpan(selectedMonth, 'month');

    if (!store.state.filter.filters[em.constants.PAGE_PATHS.monthly]) store.commit('filter/setPageFilters', { page: em.constants.PAGE_PATHS.monthly, filters: { dateFilter } });
}

function setCustomDefault() {
    if (store.state.user.user.permissions(em.constants.USER_PERMISSIONS.canCustomReport)) {
        const dateFilter = dateHelpers.getLastThirtyDays();
        if (!store.state.filter.filters[em.constants.PAGE_PATHS.custom]) store.commit('filter/setPageFilters', { page: em.constants.PAGE_PATHS.custom, filters: { dateFilter } });
    }
}

function dispatchReportChangeFilters(pagePath, filters) {
    const currentUser = store.state.user.user;
    const canHavePremiumMetrics = currentUser.permissions(em.constants.USER_PERMISSIONS.canHavePremiumMetrics);
    const availableMetrics = Object.keys(METRIC_TYPE.REPORT).reduce((acc, k) => {
        return Object.assign({}, acc, canHavePremiumMetrics || !METRIC_TYPE.REPORT[k].isPremium ? { [k]: METRIC_TYPE.REPORT[k] } : {});
    }, {});
    const globalSettings = currentUser.permissions(em.constants.USER_PERMISSIONS.canAdvancedFilters);
    store.dispatch('filter/changeFilters', {
        page: pagePath,
        filters,
        metrics: availableMetrics,
        globalSettings
    });
}

/* eslint-disable complexity */
function handleUrlChange(to) {
    showCustomReportsPaywall.value = false;
    const userStore = store.state.user;
    const currentUser = userStore.user;
    const pageName = to.params.section;
    const isMonthlyReport = to.params.section === 'monthlyReport';
    if (isMonthlyReport) store.commit('user/setShowMonthly', true);
    if (!Object.keys(em.constants.PERIOD_SPAN_KINDS).includes(pageName)) {
        return em.constants.PAGE_PATHS.monthly;
    }
    if (pageName === em.constants.PERIOD_SPAN_KINDS.custom && !currentUser.permissions(em.constants.USER_PERMISSIONS.canCustomReport)) {
        showCustomReportsPaywall.value = true;
        window.dataLayer.push({ event: 'paywallCustomReport' });
        return true;
    }
    const parsedFilters = FilterUtils.parseUrl(to.query);
    if (parsedFilters.dateFilter !== null) {
        const periodKind = dateHelpers.getSpanKind(Number(to.query.timestamp_from), Number(to.query.timestamp_to));
        if (periodKind === em.constants.PERIOD_SPAN_KINDS.monthly && currentUser.permissions(em.constants.USER_PERMISSIONS.canCustomReport) && !userStore.showMonthly) {
            return pathToFilteredPath.value(em.constants.PAGE_PATHS.custom);
        } else if (pageName !== periodKind) {
            let query = to.query;
            if (periodKind === em.constants.PERIOD_SPAN_KINDS.custom && !currentUser.permissions(em.constants.USER_PERMISSIONS.canCustomReport)) {
                query = {};
            }
            return { path: em.constants.PAGE_PATHS[periodKind], query };
        }
        dispatchReportChangeFilters(to.path, parsedFilters);
        if (currentUser.permissions(em.constants.USER_PERMISSIONS.canAdvancedFilters)) {
            const cleanQuery = FilterUtils.cleanUrlSettings(to.query);
            if (JSON.stringify(to.query) !== JSON.stringify(cleanQuery)) {
                router.replace({ query: cleanQuery });
            }
        }
    } else if (!to.params.section && store.state.user.user.permissions(em.constants.USER_PERMISSIONS.canCustomReport) && !userStore.showMonthly) {
        const path = em.constants.PAGE_PATHS.custom;
        return pathToFilteredPath.value(path);
    } else {
        let path = to.path;
        if (!to.params.section) path = em.constants.PAGE_PATHS.monthly;
        const stored = store.state.filter.filters[path];
        if (stored?.dateFilter) {
            dispatchReportChangeFilters(path, {
                dateFilter: stored.dateFilter,
                usersFilter: stored.usersFilter ?? null,
                advancedFilters: stored.advancedFilters ?? []
            });
        } else {
            return pathToFilteredPath.value(path);
        }
    }
    return true;
}
/* eslint-enable complexity */

function setShowInviteFriendsPopup() {
    const currentUser = store.state.user.user;
    showInviteFriendsPopup.value =
        currentUser.permissions(em.constants.USER_PERMISSIONS.canReferralProgram) && waffle.switch_is_active('referral_program') && waffle.switch_is_active('referral_widget');
}

onBeforeMount(() => {
    setMonthlyDefault();
    setWeeklyDefault();
    setCustomDefault();
    setShowInviteFriendsPopup();

    const result = handleUrlChange(route);
    if (result !== true) router.replace(result);
});

onBeforeRouteUpdate((to) => handleUrlChange(to));
</script>

<style lang="scss" scoped>
@import '../styles/mixins';
@import '../styles/variables';

.invite-friends {
    @include desktop {
        position: absolute;
        top: #{$navbar-height + 8rem};
        left: 110px;
        z-index: 1;
        box-shadow:
            0px 4px 6px rgba(0, 0, 0, 0.1),
            0px 2px 4px rgba(0, 0, 0, 0.06);

        width: 400px;
    }

    @include mobile {
        padding: 0.75rem;
    }
}
</style>
