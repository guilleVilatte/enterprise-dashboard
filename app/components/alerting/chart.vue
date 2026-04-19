<template>
    <div class="card has-background-white">
        <div class="flex relative">
            <div class="flex-1 flex">
                <h2 class="items-center mx-6 my-4 has-text-weight-bold">
                    {{ customMetric.name }} Over Time
                    <metric-tooltip
                        :description="tooltipText"
                        :button-text="'Find out more'"
                        :is-bottom="false"
                        class="has-text-weight-normal has-text-centered ml-2"
                        :help-link="'https://help.emailmeter.com/en/article/custom-metrics-notifications-1kyuq0g'"
                    ></metric-tooltip>
                </h2>
            </div>
            <div class="relative flex has-background-white has-border-secondary-300 m-2 rounded-md" :class="!isMobileOrTablet ? 'px-4 py-2' : 'px-2 py-0'">
                <select v-model="groupBy" name="group" class="border-0 opacity-0 absolute top-0 left-0 w-full h-full cursor-pointer" @change="$emit('change-period', groupBy)">
                    <option v-for="(value, key) of groupOptions" :key="key" :value="key">{{ value }}</option>
                </select>
                <span class="has-text-weight-bold mt-2 md:mt-0">{{ groupOptions[groupBy] }}</span>
                <i class="em-icon chevron-down color-grey my-auto ml-2"></i>
            </div>
        </div>
        <hr class="m-0 has-background-grey-light" />
        <div class="p-2">
            <div class="m-2 pr-4 pb-4 h-64 has-background-white flex p-2" :class="{ 'has-background-white text-grey-800 flex items-center': !chartData, 'pb-4': !showTeamView }">
                <apexchart v-if="chartStatus === CHART_STATUSES.loaded" class="w-full mb-2" height="100%" :options="chartOptions" :series="chartSeries"></apexchart>
                <div v-else class="has-background-white max-w-xs font-bold has-text-centered p-6 has-text-weight-bold mx-auto my-auto" :class="{ 'max-w-md p-0': loadingError }">
                    <spinner v-if="chartStatus === CHART_STATUSES.loading"></spinner>
                    <p v-else-if="chartStatus === CHART_STATUSES.notEnoughData && !showTeamView">Not enough data matches the filters you’ve applied to display this chart</p>
                    <p v-else-if="chartStatus === CHART_STATUSES.notEnoughData && showTeamView">
                        We don't have enough data from everyone on your team that matches the filters you’ve applied to display this chart
                    </p>
                    <div v-else-if="chartStatus === CHART_STATUSES.error">
                        <p class="mx-auto">We're having some trouble retrieving this data</p>
                        <p class="has-text-grey-dark">Our engineers have been notified and are working on it. Feel free to get in touch if you see this message again.</p>
                        <a href="mailto:hello@emailmeter.com" target="_blank">Get in Touch</a>
                    </div>
                </div>
            </div>
            <span v-if="showTeamView && chartStatus === CHART_STATUSES.loaded">
                <div class="border-top p-4 text-sm">
                    <p class="mb-0 font-bold">Hey, {{ user.email }}!</p>
                    <p v-if="membersBelowAverage.length > 0">
                        <span v-for="(m, i) in membersBelowAverage" :key="m.email" :class="`text-color-${m.color}`"
                            ><span v-if="i == membersBelowAverage.length - 1 && i !== 0" class="text-gray-900"> and </span><b>{{ m.email }}</b
                            ><span v-if="membersBelowAverage.length > 2 && i < membersBelowAverage.length - 2" class="text-gray-900">, </span></span
                        >
                        {{ membersBelowAverage.length == 1 ? 'is' : 'are' }} below the team average for this metric
                    </p>
                    <p v-if="noDataMembers.length > 0">
                        <span v-for="(m, i) in noDataMembers" :key="m.email" :class="`text-gray-600`"
                            ><span v-if="i == noDataMembers.length - 1 && i !== 0" class="text-gray-900"> and </span><b>{{ m }}</b
                            ><span v-if="noDataMembers.length > 2 && i < noDataMembers.length - 2" class="text-gray-900">, </span></span
                        >
                        {{ noDataMembers.length == 1 ? 'does not' : 'do not' }} have any data for the selected time period.
                    </p>
                </div>
            </span>
        </div>
    </div>
</template>

<script>
import dayjs from 'dayjs';
import { mapGetters, mapState } from 'vuex';

import { BASE_METRICS } from '../../api/parsers/alerting_parser';
import MetricTooltip from '../../components/report/metrics/metric_tooltip.vue';
import DateHelpers from '../../utils/date_helpers';
import Spinner from '../base/spinner.vue';

/**
 * @enum {string}
 */
const GROUP_BY_OPTIONS = {
    day: 'day',
    week: 'week',
    month: 'month'
};

const CHART_STATUSES = {
    loading: 'loading',
    error: 'error',
    loaded: 'loaded',
    refresing: 'refresing',
    notEnoughData: 'notEnoughData'
};

const COLOR_LIST = [
    '#50D297',
    '#0896fd',
    '#ffb26e',
    '#ff5f6f',
    '#ff73c3',
    '#9ce269',
    '#be99ff',
    '#ffe26e',
    '#8a99ff',
    '#77d2ff',
    '#c7d4e8',
    '#50cad2',
    '#ca5ef0',
    '#d49900',
    '#daa1fe',
    '#80bdf6',
    '#ff7f6e',
    '#29c166',
    '#69e284',
    '#c1a286'
];
export default {
    name: 'Chart',
    components: { Spinner, MetricTooltip },
    props: {
        customMetric: {
            type: Object,
            default: null
        },
        loadingError: {
            type: Boolean,
            default: true
        },
        periodWindow: {
            type: String,
            default: 'day'
        },
        cropDate: {
            type: Boolean,
            required: true
        },
        showTeamView: {
            type: Boolean,
            default: true
        },
        // This is only used in the case of having no selected by the user datefilter (ie. we have a fake date filter)
        metricFilters: {
            type: Object,
            required: true
        }
    },
    data() {
        return {
            CHART_STATUSES,
            groupOptions: {
                [GROUP_BY_OPTIONS.day]: 'Days',
                [GROUP_BY_OPTIONS.week]: 'Weeks',
                [GROUP_BY_OPTIONS.month]: 'Months'
            },
            groupBy: GROUP_BY_OPTIONS.day,
            refreshing: false,
            showToolTip: false,
            teamViewMembers: []
        };
    },
    computed: {
        ...mapGetters(['isMobileOrTablet']),
        ...mapState('user', ['user']),
        ...mapGetters('user', ['isTeam']),
        ...mapGetters('team', ['getAllTeamMembers']),
        tooltipText() {
            return {
                [BASE_METRICS.totalReceivedEmails.bqiName]:
                    'See how many emails you received over the chosen time period, so you can identify any  peaks and valleys in workload. You can change the time period with the drop down menu.',
                [BASE_METRICS.totalSentEmails.bqiName]:
                    'See how many emails were sent over the chosen time period, so you can spot any changes in productivity. Change the time period with the drop down menu.',
                [BASE_METRICS.averageResponseTime.bqiName]:
                    'See Average Response Times over the chosen time period, allowing you to spot any trends. You can change the time period with the drop down menu'
            }[this.customMetric.baseMetric];
        },
        // eslint-disable-next-line complexity
        chartStatus() {
            if (this.showTeamView && !this.teamChartData) return CHART_STATUSES.loading;
            const hasAnyData = () => {
                if (this.showTeamView && this.teamChartData?.teamView)
                    return this.teamChartData.teamView.every((t) => {
                        return t.data.y?.length > 1;
                    });
                else return this.customMetric.metricData.value ? Object.keys(this.customMetric.metricData.value).length !== 0 : false;
            };
            const allDataIsZero = () => this.chartData?.y.every((e) => e === 0);
            const metricStatus = this.customMetric.metricData?.status;

            if (this.refreshing) return CHART_STATUSES.refresing;
            else if (metricStatus === 'LOADING') return CHART_STATUSES.loading;
            else if (metricStatus === 'LOADED' && (!hasAnyData() || allDataIsZero())) return CHART_STATUSES.notEnoughData;
            else if (metricStatus === 'LOADED' && hasAnyData()) return CHART_STATUSES.loaded;
            else return CHART_STATUSES.error;
        },
        chartType() {
            return {
                [BASE_METRICS.totalReceivedEmails.bqiName]: 'Received',
                [BASE_METRICS.totalSentEmails.bqiName]: 'Sent',
                [BASE_METRICS.averageResponseTime.bqiName]: 'Average Response Time'
            }[this.customMetric.baseMetric];
        },
        chartData() {
            const groupedData = {
                [GROUP_BY_OPTIONS.day]: this.customMetric.getMetricDataGroupedByDay,
                [GROUP_BY_OPTIONS.week]: this.customMetric.getMetricDataGroupedByWeek,
                [GROUP_BY_OPTIONS.month]: this.customMetric.getMetricDataGroupedByMonth
            }[this.groupBy].bind(this.customMetric)();

            if (!groupedData) return null;

            return { ...this.groupDates(groupedData) };
        },
        teamChartData() {
            if (this.isTeam) {
                let teamGroupedData = null;
                teamGroupedData = {
                    [GROUP_BY_OPTIONS.day]: this.customMetric.getMetricTeamDataGroupedByDay,
                    [GROUP_BY_OPTIONS.week]: this.customMetric.getMetricTeamDataGroupedByWeek,
                    [GROUP_BY_OPTIONS.month]: this.customMetric.getMetricTeamDataGroupedByMonth
                }[this.groupBy].bind(this.customMetric)();
                if (!teamGroupedData) return null;

                const team = [];
                let max = 0;
                const avg = [];
                const emails = [];
                Object.keys(teamGroupedData).forEach((m, i) => {
                    const dataValues = this.groupDates(teamGroupedData[m]);
                    avg.push(...dataValues.y);
                    if (dataValues.max > max) max = dataValues.max;
                    const allZero = dataValues.y.every((val) => val === 0);
                    if (!allZero) {
                        team.push({ 'email': m, 'color': i, 'data': dataValues });
                        emails.push(m);
                    }
                });
                const teamAverage = this.getAverage(avg, 2);
                return { 'teamView': team, 'teamMax': max, 'teamAvg': teamAverage, 'membersWithData': emails };
            }
            return null;
        },
        chartSeries() {
            const teamSeries = [];
            if (this.isTeam && this.teamChartData?.teamView && this.showTeamView) {
                this.teamChartData.teamView.forEach((m) => {
                    teamSeries.push({ 'name': m.email, 'type': 'line', 'data': m.data.y });
                });
            }
            if (!this.showTeamView) return [{ 'name': this.chartType, 'type': 'area', 'data': this.chartData?.y }];
            return teamSeries;
        },
        // eslint-disable-next-line complexity
        chartOptions() {
            if (this.showTeamView && this.teamChartData?.teamAvg) return this.teamChartOptions;
            return this.globalOptions;
        },
        globalOptions() {
            const options = {
                'chart': {
                    'id': `${this.chartType}-histogram`,
                    'toolbar': { 'show': false },
                    'offsetX': -15
                },
                'xaxis': {
                    'type': this.chartData?.valType ?? null,
                    'categories': this.chartData?.x,
                    'convertedCatToNumeric': false
                },
                'yaxis': {
                    'min': 0,
                    'labels': {
                        'minWidth': 45,
                        'formatter': (value) => {
                            if (this.customMetric.isTime) {
                                return this.formatDate(value);
                            } else {
                                return Math.round(value).toString();
                            }
                        }
                    },
                    'tickAmount': 3,
                    'max': this.showTeamView && this.teamChartData?.teamMax ? this.teamChartData.teamMax : this.chartData?.max
                },
                'tooltip': { 'y': {} },
                'dataLabels': { 'enabled': false },
                'stroke': { 'width': 2, 'curve': 'smooth' },
                'fill': { 'opacity': 0.35 },
                'colors': this.showTeamView ? COLOR_LIST : ['#0896FD'],
                'states': { 'hover': { 'filter': { 'type': 'none' } } },
                'grid': { 'show': false },
                'legend': { 'horizontalAlign': 'left', 'offsetY': 8 },
                'annotations': {
                    position: 'front',
                    yaxis: [
                        {
                            y: 0
                        }
                    ]
                }
            };
            return options;
        },
        teamChartOptions() {
            const opt = this.globalOptions;
            opt.annotations = {
                position: 'front',
                yaxis: [
                    {
                        y: this.teamChartData?.teamAvg,
                        strokeDashArray: 2,
                        borderColor: '#000000',
                        borderWidth: 2,
                        label: {
                            borderColor: 'none',
                            orientation: 'horizontal',
                            position: 'left',
                            borderRadius: 4,
                            style: {
                                background: 'transparent',
                                color: '#000000'
                            },
                            offsetX: this.customMetric.isTime ? 120 : 100,
                            text: `Team Average: ${this.customMetric.isTime ? this.formatDate(this.teamChartData.teamAvg) : Math.round(this.teamChartData.teamAvg)}`
                        }
                    }
                ]
            };
            return opt;
        },
        membersBelowAverage() {
            if (this.showTeamView && this.teamChartData?.teamView) return this.teamChartData.teamView.filter((m) => m.data.avg < this.teamChartData.teamAvg);
            else return null;
        },
        noDataMembers() {
            if (this.teamChartData) {
                const members = this.getAllTeamMembers;
                const queryMembers = this.customMetric.queryParams.user_ids.split(',');
                const metricUsers = members.filter((member) => queryMembers.includes(String(member.googleUserId))).map((m) => m.email);
                const missing = metricUsers.filter((val) => !this.teamChartData.membersWithData.includes(val));
                return missing;
            } else return null;
        }
    },
    watch: {
        groupBy() {
            this.refreshing = true;
            setTimeout(() => {
                this.refreshing = false;
            }, 0);
        },
        periodWindow(newValue) {
            this.groupBy = newValue;
        }
    },
    mounted() {
        this.$emit('change-period', this.groupBy);
    },
    methods: {
        groupDates(groupedData) {
            let groupedDataDates = Object.keys(groupedData);
            if (this.cropDate) {
                const minDay = dayjs.unix(this.metricFilters.dateFilter.timestampFrom).subtract(1, 'day');
                const maxDay = dayjs.unix(this.metricFilters.dateFilter.timestampTo);
                groupedDataDates = groupedDataDates.filter((ts) => {
                    const date = dayjs.unix(ts / 1000);
                    return date.isAfter(minDay).valueOf() && date.isBefore(maxDay);
                });
            }
            const reducedData = groupedDataDates.reduce(
                (acc, ts) => {
                    let xData;
                    switch (this.groupBy) {
                        case GROUP_BY_OPTIONS.month:
                            xData = dayjs.unix(ts / 1000).format('MMM YY');
                            break;
                        default:
                            xData = Number.parseInt(ts);
                            break;
                    }
                    const value = groupedData[ts]?.value ?? groupedData[ts];
                    return Object.assign({}, acc, { x: [...acc.x, xData], y: [...acc.y, value] });
                },
                { x: [], y: [] }
            );
            const type = typeof reducedData.x[0] === 'number' ? 'datetime' : 'text';
            reducedData.avg = this.getAverage(reducedData.y, 2);
            return { ...reducedData, valType: type, max: Math.max(...reducedData.y) };
        },
        getAverage(data, decimals) {
            if (!data) return;
            const average = data?.reduce((acc, e) => acc + e, 0) / data.length;
            return Math.round(average * 10 ** decimals) / 10 ** decimals;
        },
        formatDate(value) {
            const { days, hours, minutes, seconds } = DateHelpers.parseTime(value);
            return `${days * 24 + hours}h ${minutes.toString().padStart(2, '0')}m ${seconds.toString().padStart(2, '0')}s`;
        }
    }
};
</script>

<style lang="scss" scoped>
@import '../../styles/variables';
@import '../../styles/alerting_colors';

$grey: #7b838e;
$grey-800: #e7eaee;
.has-border-secondary-300 {
    border: 1px solid $secondary-300;
}
.has-background-grey-800 {
    background-color: $grey-800 !important;
}

.color-grey {
    color: $grey;
}

.border-top {
    border-top: 1px solid #e7eaee;
}
</style>
