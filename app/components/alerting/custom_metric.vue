<template>
    <section id="report" class="section mb-6 mx-auto">
        <div class="flex flex-col mb-4 md:mb-6" :class="{ 'border-bottom pb-1 w-full': isMobileOrTablet }">
            <div class="flex">
                <delete-confirmation
                    v-if="showDeleteModal"
                    :title="`Are you sure you want to delete ${customMetric.name}?`"
                    :subtitle="'All the accompanying configurations for this Notification will also be permanently deleted.'"
                    @close-confirm="showDeleteModal = false"
                    @confirm="onDeleteConfirm"
                ></delete-confirmation>
                <div class="flex w-full">
                    <div class="flex flex-1">
                        <h2 class="is-size-4 has-text-weight-bold is-2 float-left is-size-5">{{ customMetric.name }}</h2>
                        <div class="relative">
                            <a id="open-dropdown" class="em-icon chevron-down has-text-grey-darker mt-2 ml-4" @click="dropDownOpen = !dropDownOpen"></a>
                            <drop-down
                                v-if="dropDownOpen"
                                :custom-metric="customMetric"
                                :from-custom-metric-detail="true"
                                @close-dropdown="dropDownOpen = false"
                                @delete-modal="showDeleteModal = true"
                            ></drop-down>
                        </div>
                    </div>
                    <div v-if="isTeam" class="float-right bg-gray-400 p-1 rounded">
                        <div class="flex">
                            <div
                                class="bg-gray-400 text-gray-700 font-bold px-4 py-2 rounded cursor-pointer"
                                :class="{ 'has-background-white': teamView == TEAM_CHART.GLOBAL }"
                                @click="teamView = TEAM_CHART.GLOBAL"
                            >
                                {{ isTeam ? 'Team Overall' : 'Global Average' }}
                            </div>
                            <div
                                class="bg-gray-400 text-gray-700 font-bold px-4 py-2 rounded cursor-pointer"
                                :class="{ 'has-background-white': teamView == TEAM_CHART.AVERAGE }"
                                @click="teamView = TEAM_CHART.AVERAGE"
                            >
                                Individual Members
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <span class="text-xs mt-0"
                >Based on: <b>{{ customMetric.formattedBaseMetric }}</b></span
            >
        </div>
        <filter-bar
            :filters="metricFilters"
            :is-fake-date-filter="hasMetricDateFilter"
            @manage-users="onManageUsers"
            @manage-advanced-filters="onManageAdvancedFilters"
            @date-range-update="onDateRangeUpdate"
        ></filter-bar>
        <div class="columns">
            <div class="column is-two-thirds">
                <chart
                    class="mt-6"
                    :custom-metric="customMetric"
                    :crop-date="hasMetricDateFilter"
                    :period-window="period"
                    :metric-filters="metricFilters"
                    :show-team-view="teamView == TEAM_CHART.AVERAGE"
                    @change-period="period = $event"
                ></chart>
                <div v-if="customMetric.baseMetric === BASE_METRICS.averageResponseTime.bqiName" class="flex flex-col mt-6 px-6 text-sm">
                    <template>
                        <span v-if="user.config.businessHoursEnabled">We take into account your work hours when calculating {{ customMetric.formattedBaseMetric }} metrics</span>
                        <span v-else>We're not taking into account your work hours when calculating {{ customMetric.formattedBaseMetric }} metrics</span>
                        <router-link :to="{ name: PAGE_NAMES.settings }" tag="a" class="font-semibold">To customize or enable this feature go to Settings</router-link>
                    </template>
                </div>
                <compare v-if="chipsData" :custom-metric="customMetric" :period="period" :items="chipsData" class="mt-2 md:mt-6"></compare>
                <insights v-if="insights && !isMobileOrTablet" class="mt-6" :lines="insights"></insights>
            </div>
            <div class="column">
                <div class="w-full has-background-gray-100 mt-2 md:mt-6 rounded-t shadow">
                    <notifications :custom-metric="customMetric" :selected-period="getPeriod()"></notifications>
                </div>
                <div v-if="!isMobileOrTablet" class="border-top p-4 has-background-gray-100 rounded-b w-full shadow">
                    <p class="has-text-weight-bold is-size-9 text-blue-500 mr-2">
                        <i class="em-icon notification-question-circle is-size-8 text-blue-500 mr-2"></i
                        ><a href="https://help.emailmeter.com/en/article/custom-metrics-notifications-1kyuq0g" target="_blank">Learn how to use Notifications</a>
                    </p>
                </div>
            </div>
        </div>
    </section>
</template>

<script>
import dayjs from 'dayjs';
import ClickOutside from 'vue-click-outside';
import { mapGetters, mapState } from 'vuex';

import { BASE_METRICS } from '../../api/parsers/alerting_parser';
import DateFilter from '../../models/filters/date_filter';
import PAGE_NAMES from '../../router/pages';
import DateHelpers from '../../utils/date_helpers';
import Chart from './chart.vue';
import Compare from './compare.vue';
import DropDown from './drop_down.vue';
import FilterBar from './filter_bar.vue';
import Insights from './insights.vue';
import DeleteConfirmation from './modals/delete_confirmation.vue';
import Notifications from './notifications.vue';
import { EDIT_ACTIONS, PERIOD_OPTIONS } from './setup/alerting_constants';

const TEAM_CHART = {
    'AVERAGE': 'average',
    'GLOBAL': 'global'
};
/**
 * @param {number} a
 * @param {number} b
 * @returns {string|undefined}
 */
function compare(a, b) {
    const result = (100 * ((a - b) / b)).toFixed(2);
    if (['Infinity', 'NaN'].includes(result)) return undefined;
    else return result;
}

/**
 * @param {(number | {weight: number, value: number})[]} list
 * @returns {number}
 */
function average(list) {
    const { value } = list.reduce(
        (acc, e) => {
            if ((e?.value ?? e) === 0) return acc;

            const value = (acc.value * acc.weight + (e?.value ?? e) * (e?.weight ?? 1)) / (acc.weight + (e?.weight ?? 1));
            const weight = acc.weight + (e?.weight ?? 1);
            return { value, weight };
        },
        { weight: 0, value: 0 }
    );
    return value;
}

export default {
    name: 'CustomMetric',
    components: { FilterBar, Notifications, Chart, Insights, Compare, DropDown, DeleteConfirmation },
    directives: { ClickOutside },
    data() {
        return {
            BASE_METRICS,
            PAGE_NAMES,
            dropDownOpen: false,
            chipsData: null,
            period: 'day',
            customMetric: null,
            nonDateFilteredMetricData: null,
            showDeleteModal: false,
            teamView: TEAM_CHART.GLOBAL,
            TEAM_CHART
        };
    },
    computed: {
        ...mapState('user', ['user']),
        ...mapState('alerting', ['customMetrics']),
        ...mapGetters(['isMobileOrTablet']),
        ...mapGetters('user', ['isTeam']),
        // eslint-disable-next-line complexity
        insights() {
            if (this.customMetric.metricData?.status !== 'LOADED') return null;
            let currentPeriodValue;
            let previousPeriodValue;
            if (this.customMetric.previousPeriodMetricData) {
                if (this.customMetric.isTime) {
                    currentPeriodValue = average(Object.values(this.customMetric.metricData.value));
                    previousPeriodValue = average(Object.values(this.customMetric.previousPeriodMetricData.value));
                } else {
                    currentPeriodValue = Object.values(this.customMetric.metricData.value).reduce((a, e) => a + e, 0);
                    previousPeriodValue = Object.values(this.customMetric.previousPeriodMetricData.value).reduce((a, e) => a + e, 0);
                }
            } else {
                let monthDiff = 1;
                const from = dayjs(this.metricFilters.dateFilter.timestampFrom * 1000);
                const to = dayjs(this.metricFilters.dateFilter.timestampTo * 1000);
                if (this.period === 'month') monthDiff += Math.abs(from.diff(to, 'month')) - 1;

                const pastPeriodDays = from.subtract(30 * monthDiff, 'day').unix() * 1000;
                const currentPeriodData = Object.keys(this.customMetric.metricData.value)
                    .filter(e => e > from)
                    .map(ts => this.customMetric.metricData.value[ts]);

                if (this.customMetric.isTime) {
                    currentPeriodValue = average(currentPeriodData);
                } else {
                    currentPeriodValue = currentPeriodData.reduce((a, e) => a + e, 0);
                }

                const previousPeriodData = Object.keys(this.customMetric.metricData.value)
                    .filter(e => e < from && e > pastPeriodDays)
                    .map(ts => this.customMetric.metricData.value[ts]);
                if (this.customMetric.isTime) {
                    previousPeriodValue = average(previousPeriodData);
                } else {
                    previousPeriodValue = previousPeriodData.reduce((a, e) => a + e, 0);
                }
            }
            const compareResult = compare(currentPeriodValue, previousPeriodValue) ?? 0;
            const insightList = {
                [BASE_METRICS.totalReceivedEmails.bqiName]: [
                    `${this.isTeam ? 'Your team' : "You've"} received <b>${currentPeriodValue} emails</b> during the filtered time period. This is a <b>${Math.abs(compareResult)}% ${
                        compareResult > 0 ? 'increase' : 'decrease'
                    }</b> from the <b>${previousPeriodValue} emails</b> received in the previous period`
                ],
                [BASE_METRICS.totalSentEmails.bqiName]: [
                    `${this.isTeam ? 'Your team' : "You've"} sent <b>${currentPeriodValue} emails</b> during the filtered time period. This is a <b>${Math.abs(compareResult)}% ${
                        compareResult > 0 ? 'increase' : 'decrease'
                    }</b> from the <b>${previousPeriodValue} emails</b> sent in the previous period`
                ],
                [BASE_METRICS.averageResponseTime.bqiName]: [
                    `${this.isTeam ? "Your team's" : 'Your'} Average Response Time is <b>${this.formatSecondsToTwoUnits(currentPeriodValue)}</b> during the filtered time period, a  <b>${Math.abs(
                        compareResult
                    )}% ${compareResult > 0 ? 'increase' : 'decrease'}</b> from </b>${this.formatSecondsToTwoUnits(previousPeriodValue)}</b> in the previous period`
                ]
            }[this.customMetric.baseMetric];
            return insightList;
        },
        metricData() {
            return this.customMetric.metricData;
        },
        isMetricDataLoaded() {
            return Boolean(this.customMetric?.metricData?.status === 'LOADED' && this.customMetric?.metricData?.value);
        },
        metricFilters() {
            const metricFilters = this.customMetric?.getParsedFilters();
            if (!metricFilters.dateFilter) {
                const from = dayjs()
                    .startOf(this.period)
                    .subtract({ day: 29, week: 3, month: 5 }[this.period], this.period)
                    .unix();
                const to = dayjs()
                    .subtract(1, 'day')
                    .unix();
                metricFilters.dateFilter = new DateFilter(from, to);
            }

            return metricFilters;
        },
        hasMetricDateFilter() {
            return !this.customMetric.queryParams.timestamp_to;
        }
    },
    watch: {
        $route() {
            this.setCustomMetric();
        },
        customMetric: {
            handler() {
                if (this.customMetric && !this.customMetric.metricData) {
                    this.$store.dispatch('alerting/fetchMetricData', { customMetric: this.customMetric, teamView: this.isTeam });
                }
            },
            immediate: true
        },
        period: {
            handler(val) {
                this.$bus.emit(this.$bus.events.setAlertWindow, { window: this.getPeriod() });
                this.period = val;
                if (this.isMetricDataLoaded) {
                    this.getChipsData();
                }
            }
        },
        isMetricDataLoaded: {
            handler() {
                if (this.isMetricDataLoaded && this.nonDateFilteredMetricData === null) {
                    this.nonDateFilteredMetricData = this.customMetric.metricData.value;
                }

                if (this.isMetricDataLoaded && this.chipsData === null) {
                    this.getChipsData();
                }
            },
            immediate: true
        }
    },
    beforeMount() {
        this.setCustomMetric();

        if (!this.customMetrics.find(m => m.slug === this.$route.params.customMetric)) this.$router.push({ name: 'customMetrics' });
        this.$bus.on(this.$bus.events.setAlertWindow, this.setPeriod);
    },
    beforeDestroy() {
        this.$bus.off(this.$bus.events.setAlertWindow, this.setPeriod);
    },
    methods: {
        closeDropDown() {
            this.dropDownOpen = false;
        },
        setCustomMetric() {
            this.customMetric = this.customMetrics.find(m => m.slug === this.$route.params.customMetric);
        },
        onManageUsers() {
            this.$router.push({ name: PAGE_NAMES.customMetrics, params: { action: EDIT_ACTIONS.editTeam, customMetric: this.customMetric } });
        },
        onManageAdvancedFilters() {
            this.$router.push({ name: PAGE_NAMES.customMetrics, params: { action: EDIT_ACTIONS.editFilters, customMetric: this.customMetric } });
        },
        onDateRangeUpdate(dateFilter) {
            this.$set(this.customMetric, 'queryParams', {
                ...this.customMetric.queryParams,
                'timestamp_from': dateFilter.timestampFrom,
                'timestamp_to': dateFilter.timestampTo
            });
            this.$store.dispatch('alerting/fetchMetricData', { customMetric: this.customMetric, teamView: this.isTeam });
        },
        onDeleteConfirm() {
            this.$store.dispatch('alerting/deleteCustomMetric', this.customMetric).then(() => {
                this.$router.push({ name: PAGE_NAMES.customMetrics });
            });
        },
        setPeriod(val) {
            PERIOD_OPTIONS.forEach(elem => {
                if (val.window === elem.value) this.period = elem.text.toLowerCase();
            });
        },
        getPeriod() {
            const window = PERIOD_OPTIONS.filter(elem => this.period === elem.text.toLowerCase());
            return window[0].value;
        },
        getChipsData() {
            const daysList = Object.keys(this.nonDateFilteredMetricData)
                .reverse()
                .map(d => dayjs.unix(d / 1000));
            const periodData = [];
            const jump = 30;
            const periods = [1, 2, 3, 6, 12, 24];
            periods.forEach((period, index) => {
                const to = period * jump;
                const from = to - jump;
                const resentDay = dayjs.utc().subtract(from, 'day');
                const oldestDate = dayjs.utc().subtract(to, 'day');
                const periodDateList = daysList.filter(d => {
                    const a = d.isAfter(oldestDate) && d.isBefore(resentDay);
                    return a;
                });
                if (periodDateList.length === 0) {
                    periodData[index] = 0;
                } else {
                    const periodValues = periodDateList.map(d => {
                        const key = d.unix() * 1000;
                        return this.nonDateFilteredMetricData[key];
                    });
                    if (this.customMetric.isTime) periodData[index] = Math.round(average(periodValues));
                    else {
                        const sum = periodValues.reduce((a, b) => a + b);
                        periodData[index] = Math.round(sum / periodValues.length);
                    }
                }
            });

            if (!this.customMetric.isTime) {
                periods.forEach((_, index) => {
                    periodData[index] = periodData[index] * { day: 1, week: 7, month: 30 }[this.period];
                });
            }

            this.chipsData = [
                {
                    title: 'Last 30 Days',
                    value: periodData[0]
                },
                {
                    title: '1 Month Ago',
                    value: periodData[1],
                    increment: compare(periodData[1], periodData[0])
                },
                {
                    title: '3 Months Ago',
                    value: periodData[2],
                    increment: compare(periodData[2], periodData[0])
                },
                {
                    title: '6 Months Ago',
                    value: periodData[3],
                    increment: compare(periodData[3], periodData[0])
                },
                {
                    title: '12 Months Ago',
                    value: periodData[4],
                    increment: compare(periodData[4], periodData[0])
                },
                {
                    title: '24 Months Ago',
                    value: periodData[5],
                    increment: compare(periodData[5], periodData[0])
                }
            ];
        },
        formatSecondsToTwoUnits(secs) {
            const { days, hours, minutes } = DateHelpers.parseTime(secs);
            if (days > 0) return `${days}d ${hours}h`;
            return `${hours}h ${minutes.toString().padStart(2, '0')}m`;
        }
    }
};
</script>

<style scoped>
.border-top {
    border-top: solid 1px #e7eaee;
}
.border-bottom {
    border-bottom: solid 1px #e7eaee;
}
.bottom {
    bottom: 0;
}
.has-background-gray-100 {
    background-color: #f9fafb;
}
.bg-gray-400 {
    background-color: #d0d5dd;
}
</style>
