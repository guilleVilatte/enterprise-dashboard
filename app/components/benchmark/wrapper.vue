<template>
    <div v-if="metrics" id="benchmark-wrapper">
        <metric-card
            v-for="metric in metricList"
            :key="metric.label"
            :error="error"
            :metric="metric"
            :value="metricVal(metric.value)"
            :category="current"
            :loading="loading"
            :show-chart="showChart"
        ></metric-card>
    </div>
</template>

<script>
import { mapGetters, mapState } from 'vuex';

import { STATUS } from '../../api/parsers/bqi_parser';
import METRIC_TYPE from '../../models/metric_type';
import dateHelpers from '../../utils/date_helpers';
import MetricCard from './card.vue';

const METRIC_TOOLTIP = {
    'sent': { action: 'number of sent messages', average: 'number of messages' },
    'received': { action: 'number of received messages', average: 'number of messages' },
    'responseTimes': { action: 'response time', average: 'response time' }
};

export default {
    name: 'BenchmarkWrapper',
    components: { MetricCard },
    props: {
        current: {
            type: String,
            default: null
        },
        selectedTeam: {
            type: Array,
            default: null
        },
        loading: {
            type: Boolean,
            default: false
        },
        error: {
            type: Boolean,
            default: false
        }
    },
    computed: {
        ...mapState('benchmark', ['benchmarks']),
        ...mapState('filter', ['metrics']),
        ...mapGetters('user', ['isTeam']),
        totalEmailsSent() {
            return this.metrics?.totalEmailsSent.status === STATUS.LOADED ? this.metrics.totalEmailsSent.value : 0;
        },
        avgResponseTime() {
            return this.metrics?.averageResponseTime.status === STATUS.LOADED ? this.metrics.averageResponseTime.value : 0;
        },
        totalEmailsReceived() {
            return this.metrics?.totalEmailsReceived.status === STATUS.LOADED ? this.metrics.totalEmailsReceived.value : 0;
        },
        currentBenchmark() {
            return this.benchmarks?.find((benchmark) => benchmark?.category === this.current) ?? null;
        },
        teamStats() {
            if (this.isTeam) {
                if (this.metrics && this.metrics[METRIC_TYPE.TEAM.teamStats.name].status === STATUS.LOADED) {
                    return this.metrics[METRIC_TYPE.TEAM.teamStats.name].value;
                } else return undefined;
            } else return undefined;
        },
        showChart() {
            if (this.isTeam) return this.selectedTeam?.length > 0;
            return true;
        },
        teamList() {
            const teamData = {
                email: [],
                received: [],
                sent: [],
                average: []
            };
            teamData.received.push({ email: 'Team Average', val: this.getAverage(this.teamStats, 'received', 0) });
            teamData.sent.push({ email: 'Team Average', val: this.getAverage(this.teamStats, 'sent', 0) });
            teamData.average.push({ email: 'Team Average', val: this.getAverage(this.teamStats, 'avgResponse', 2) });
            if (this.teamStats) {
                Object.keys(this.teamStats).forEach((member) => {
                    {
                        if (this.selectedTeam?.length && this.selectedTeam.includes(this.teamStats[member].email)) {
                            teamData.received.push({ email: this.teamStats[member].email, val: this.teamStats[member].received });
                            teamData.sent.push({ email: this.teamStats[member].email, val: this.teamStats[member].sent });
                            teamData.average.push({ email: this.teamStats[member].email, val: this.teamStats[member].avgResponse });
                        }
                    }
                });
            }
            return teamData;
        },
        singleData() {
            return { received: [this.totalEmailsReceived], sent: [this.totalEmailsSent], average: [this.avgResponseTime] };
        },
        metricList() {
            const data = this.isTeam ? this.teamList : this.singleData;
            return [
                {
                    label: 'Messages Received',
                    metric: 'messages_received',
                    action: 'receive',
                    value: data.received,
                    color: ['#3DBEFF'],
                    secondaryColor: '#A7E2FF',
                    data: this.currentBenchmark?.received,
                    tooltip: this.getText('received')
                },
                {
                    label: 'Messages Sent',
                    metric: 'messages_sent',
                    action: 'send',
                    value: data.sent,
                    color: ['#50D297'],
                    secondaryColor: '#C5EFDC',
                    data: this.currentBenchmark?.sent,
                    tooltip: this.getText('sent')
                },
                {
                    label: 'Average Response Time',
                    metric: 'average_response',
                    action: 'reply',
                    value: data?.average,
                    color: ['#BE99FF'],
                    secondaryColor: '#E9DCFF',
                    data: this.currentBenchmark?.response,
                    tooltip: this.getText('responseTimes')
                }
            ];
        }
    },
    methods: {
        formatDate(seconds) {
            return dateHelpers.formatDate(seconds);
        },
        getAverage(data, field, decimals) {
            if (!data) return;
            const average =
                data?.reduce((acc, e) => {
                    acc += e[field];
                    return acc;
                }, 0) / data.length;
            return Math.round(average * 10 ** decimals) / 10 ** decimals;
        },
        metricVal(val) {
            if (this.isTeam) return val[0].val;
            return val[0];
        },
        getText(m) {
            return `The average ${METRIC_TOOLTIP[m].average} for other people in this category, shown compared to your own ${METRIC_TOOLTIP[m].action}. You can change the month you're comparing with the drop down in the top right.`;
        }
    }
};
</script>
