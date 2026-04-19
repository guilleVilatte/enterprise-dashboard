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

<script>
import { mapGetters, mapState } from 'vuex';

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

function setWeeklyDefault(vm) {
    const timestampTo = vm.$store.state.filter.dataSpan.timestampTo;
    const selectedWeek = dateHelpers.getLastPeriod(timestampTo, 'week');
    const dateFilter = dateHelpers.getPeriodSpan(selectedWeek, 'week');

    if (!vm.$store.state.filter.filters[vm.$em.constants.PAGE_PATHS.weekly]) vm.$store.commit('filter/setPageFilters', { page: vm.$em.constants.PAGE_PATHS.weekly, filters: { dateFilter } });
}

function setMonthlyDefault(vm) {
    const timestampTo = vm.$store.state.filter.dataSpan.timestampTo;
    const selectedMonth = dateHelpers.getLastPeriod(timestampTo, 'month');
    const dateFilter = dateHelpers.getPeriodSpan(selectedMonth, 'month');

    if (!vm.$store.state.filter.filters[vm.$em.constants.PAGE_PATHS.monthly]) vm.$store.commit('filter/setPageFilters', { page: vm.$em.constants.PAGE_PATHS.monthly, filters: { dateFilter } });
}

function setCustomDefault(vm) {
    if (vm.$store.state.user.user.permissions(vm.$em.constants.USER_PERMISSIONS.canCustomReport)) {
        const dateFilter = dateHelpers.getLastThirtyDays();
        if (!vm.$store.state.filter.filters[vm.$em.constants.PAGE_PATHS.custom]) vm.$store.commit('filter/setPageFilters', { page: vm.$em.constants.PAGE_PATHS.custom, filters: { dateFilter } });
    }
}

function dispatchReportChangeFilters(vm, pagePath, filters) {
    const user = vm.$store.state.user.user;
    const canHavePremiumMetrics = user.permissions(vm.$em.constants.USER_PERMISSIONS.canHavePremiumMetrics);
    const availableMetrics = Object.keys(METRIC_TYPE.REPORT).reduce((acc, k) => {
        return Object.assign({}, acc, canHavePremiumMetrics || !METRIC_TYPE.REPORT[k].isPremium ? { [k]: METRIC_TYPE.REPORT[k] } : {});
    }, {});
    const globalSettings = user.permissions(vm.$em.constants.USER_PERMISSIONS.canAdvancedFilters);
    vm.$store.dispatch('filter/changeFilters', {
        page: pagePath,
        filters,
        metrics: availableMetrics,
        globalSettings
    });
}

/* eslint-disable complexity */
function handleUrlChange(vm, from, to, next) {
    vm.showCustomReportsPaywall = false;
    const userStore = vm.$store.state.user;
    const user = userStore.user;
    const pageName = to.params.section;
    const isMonthlyReport = to.params.section === 'monthlyReport';
    if (isMonthlyReport) vm.$store.commit('user/setShowMonthly', true);
    if (!Object.keys(vm.$em.constants.PERIOD_SPAN_KINDS).includes(pageName)) {
        next(vm.$em.constants.PAGE_PATHS.monthly);
        return;
    }
    if (pageName === vm.$em.constants.PERIOD_SPAN_KINDS.custom && !user.permissions(vm.$em.constants.USER_PERMISSIONS.canCustomReport)) {
        vm.showCustomReportsPaywall = true;
        window.dataLayer.push({ event: 'paywallCustomReport' });
        return;
    }
    const parsedFilters = FilterUtils.parseUrl(to.query);
    if (parsedFilters.dateFilter !== null) {
        const periodKind = dateHelpers.getSpanKind(Number(to.query.timestamp_from), Number(to.query.timestamp_to));
        if (periodKind === vm.$em.constants.PERIOD_SPAN_KINDS.monthly && user.permissions(vm.$em.constants.USER_PERMISSIONS.canCustomReport) && !userStore.showMonthly) {
            next(vm.$store.getters['filter/pathToFilteredPath'](vm.$em.constants.PAGE_PATHS.custom));
        } else if (pageName !== periodKind) {
            let query = to.query;
            if (periodKind === vm.$em.constants.PERIOD_SPAN_KINDS.custom && !user.permissions(vm.$em.constants.USER_PERMISSIONS.canCustomReport)) {
                query = {};
            }
            next({ path: vm.$em.constants.PAGE_PATHS[periodKind], query: query });
            return;
        }
        dispatchReportChangeFilters(vm, to.path, parsedFilters);
        if (user.permissions(vm.$em.constants.USER_PERMISSIONS.canAdvancedFilters)) {
            const cleanQuery = FilterUtils.cleanUrlSettings(to.query);
            if (JSON.stringify(to.query) !== JSON.stringify(cleanQuery)) {
                vm.$router.replace({ query: cleanQuery });
                next();
            }
        }
    } else if (!to.params.section && vm.$store.state.user.user.permissions(vm.$em.constants.USER_PERMISSIONS.canCustomReport) && !userStore.showMonthly) {
        const path = vm.$em.constants.PAGE_PATHS.custom;
        next(vm.$store.getters['filter/pathToFilteredPath'](path));
    } else {
        let path = to.path;
        if (!to.params.section) path = vm.$em.constants.PAGE_PATHS.monthly;
        const stored = vm.$store.state.filter.filters[path];
        if (stored?.dateFilter) {
            dispatchReportChangeFilters(vm, path, {
                dateFilter: stored.dateFilter,
                usersFilter: stored.usersFilter ?? null,
                advancedFilters: stored.advancedFilters ?? []
            });
        } else {
            next(vm.$store.getters['filter/pathToFilteredPath'](path));
        }
    }
}
/* eslint-enable complexity */

function setShowInviteFriendsPopup(vm) {
    const user = vm.$store.state.user.user;
    vm.showInviteFriendsPopup =
        user.permissions(vm.$em.constants.USER_PERMISSIONS.canReferralProgram) && vm.$waffle.switch_is_active('referral_program') && vm.$waffle.switch_is_active('referral_widget');
}

export default {
    name: 'Report',
    components: {
        CardBatchLoading,
        PaywallScreen,
        ReportContent,
        ReportNavigation,
        InviteFriendsPopup,
        TrialsTopBar
    },
    beforeRouteEnter(to, from, next) {
        next((vm) => {
            setMonthlyDefault(vm);
            setWeeklyDefault(vm);
            setCustomDefault(vm);
            setShowInviteFriendsPopup(vm);
            handleUrlChange(vm, from, to, next);
        });
    },
    beforeRouteUpdate(to, from, next) {
        handleUrlChange(this, from, to, next);
        next();
    },
    data() {
        return {
            showCustomReportsPaywall: false,
            showInviteFriendsPopup: false,
            illustrationPaywall: illustrationCustomReportPaywall
        };
    },
    computed: {
        ...mapGetters('batch', ['premiumBatch']),
        ...mapState('user', ['user']),
        ...mapGetters('user', ['isTeam']),
        ...mapGetters('billing', ['isPro']),
        showPremiumBatch() {
            return this.$route.path === this.$em.constants.PAGE_PATHS.custom && this.premiumBatch && !this.premiumBatch.isComplete();
        },
        hideReportNav() {
            return this.isPro || this.isTeam || this.user.isTrial || this.user.isTeamMember;
        }
    }
};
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
