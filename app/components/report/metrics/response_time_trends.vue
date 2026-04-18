<template>
    <div v-if="canShowData" id="response_time_trends">
        <apexchart class="w-full" width="100%" height="230px" :options="chartOptions" :series="chartData"></apexchart>
        <hr class="mt-0 mb-2" />
        <div>
            <span class="has-text-weight-bold is-size-8">Your Insight</span>
            <p class="has-text-grey-dark is-size-9 mb-0 text-insight">{{ insightMessage }}</p>
        </div>
    </div>
    <response-time-trends-mock v-else>
        <p>There's not enough data to display this graph correctly</p>
    </response-time-trends-mock>
</template>

<script>
import dateHelpers from '../../../utils/date_helpers';
import utils from '../../../utils/utils';
import ReportMetricMixin from '../mixins/report_metric_mixin';
import { LINE_CHART_OPTIONS } from './chart_options';
import ResponseTimeTrendsMock from './response_time_trends_mock.vue';

export default {
    name: 'ResponseTimeTrends',
    components: { ResponseTimeTrendsMock },
    mixins: [ReportMetricMixin],
    computed: {
        currentMetric() {
            return this.$props.requiredMetrics[0];
        },
        regressionCoefficient() {
            const x = this.dates;
            const y = this.chartData[0].data;
            const n = x.length;
            const sumX = x.reduce((a, v) => a + v, 0);
            const meanX = sumX / n;
            const sumY = y.reduce((a, v) => a + v, 0);
            const meanY = sumY / n;
            const sp = x.reduce((a, _, i) => a + (x[i] - meanX) * (y[i] - meanY), 0);
            const ssx = x.reduce((a, v) => a + (v - meanX) ** 2, 0);
            const coef = sp / ssx;
            return coef;
        },
        insightMessage() {
            if (this.regressionCoefficient > 0) return "Don't give up! Keep trying to reply faster!";
            else return 'Keep it up! Your response times are improving!';
        },
        canShowData() {
            return this.dates.length > 2;
        },
        dates() {
            return Object.keys(this.componentMetrics[this.currentMetric.name].value).map(d => Number.parseInt(d));
        },
        chartOptions() {
            return utils.deepMergeObjects(LINE_CHART_OPTIONS, {
                markers: {
                    size: 5,
                    colors: undefined,
                    strokeWidth: 0,
                    hover: {
                        size: 7
                    }
                },
                fill: {
                    type: 'gradient',
                    gradient: {
                        type: 'vertical',
                        colorStops: [
                            {
                                offset: 0,
                                color: '#4d596a',
                                opacity: 1
                            },
                            {
                                offset: 100,
                                color: '#50d297',
                                opacity: 1
                            }
                        ]
                    }
                },
                stroke: {
                    width: 5
                },

                chart: { id: 'response-time-trends', group: 'response-time-trends' },
                colors: ['#50d297'],
                xaxis: {
                    categories: this.dates,
                    tickPlacement: 'on',
                    tickAmount: 4
                },
                grid: {
                    padding: {
                        left: 0
                    }
                },

                yaxis: {
                    labels: {
                        offsetX: -15,
                        formatter: val => {
                            const fDate = dateHelpers.parseTime(val);
                            return `${fDate.hours.toString().padStart(2, '0')}:${fDate.minutes.toString().padStart(2, '0')}:${fDate.seconds.toString().padStart(2, '0')}`;
                        }
                    }
                },
                tooltip: {
                    y: { formatter: dateHelpers.formatDate }
                }
            });
        },
        chartData() {
            return [
                {
                    name: 'Response Time',
                    data: Object.values(this.componentMetrics[this.currentMetric.name].value)
                }
            ];
        }
    },
    mounted() {
        this.$emit('metric-unavailable', !this.canShowData);
    }
};
</script>
