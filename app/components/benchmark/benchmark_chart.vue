<template>
    <div class="overflow-y-hidden overflow-x-hidden flex">
        <div class="my-auto flex-none">
            <div v-for="data in chartData.series[0].data" :key="data.email" class="text-xs font-semibold py-1" :class="{ 'py-2': spacing > 2, 'py-3': spacing > 5 }">
                {{ cutEmail(data.email) }}
            </div>
        </div>
        <apexchart v-if="metric.data" class="flex-1" type="bar" :height="settings.chartHeight" :options="chartOptions" :series="chartData.series"></apexchart>
        <div class="my-auto ml-2 flex-none">
            <p v-for="data in chartData.series[0].data" :key="data.email" class="text-sm font-bold" :class="{ 'pb-2': spacing > 3, 'pb-3': spacing > 5 }">
                {{ String(labelText(data.realVal)).replace('0s', '') }}<span v-if="!isTime" class="text-month">/month</span>
            </p>
        </div>
    </div>
</template>

<script>
import { mapGetters, mapState } from 'vuex';

import { BENCHMARKS_CAT } from '../../constants/benchmarks';
import dateHelpers from '../../utils/date_helpers';
import utils from '../../utils/utils';
import { BENCHMARKS_CHART_OPTIONS } from '../report/metrics/chart_options';
export default {
    name: 'BenchmarkCard',
    props: {
        metric: {
            type: Object,
            default: null
        },
        small: {
            type: Boolean,
            default: false
        },
        category: {
            type: String,
            default: null
        },
        isTime: {
            type: Boolean,
            default: false
        },
        report: {
            type: Boolean,
            default: false
        }
    },
    computed: {
        ...mapState('user', ['user']),
        ...mapGetters('user', ['isTeam']),
        showMinBar() {
            return this.metric.data?.min + this.metric.data?.min * 0.01;
        },
        spacing() {
            return this.metric.value.length;
        },
        chartData() {
            let data = [];
            if (this.isTeam && !this.report) {
                this.metric.value.forEach((d) => {
                    data.push({
                        name: d.email,
                        x: '',
                        y: d.val < this.metric.data?.min && d.val > 0 ? this.showMinBar : d.val,
                        realVal: d.val,
                        email: d.email === this.user.email ? 'You' : d.email
                    });
                });
            } else {
                data = [
                    {
                        name: '',
                        x: '',
                        y: this.metric.value[0] < this.metric.data?.min && this.metric.value[0] > 0 ? this.showMinBar : this.metric.value[0],
                        realVal: this.metric.value[0],
                        email: 'You'
                    }
                ];
            }

            return {
                series: [{ data }]
            };
        },
        settings() {
            if (this.report) return { fontSize: '12px', barHeight: '45%', annotationY: 0, labelY: -8, chartHeight: 100 };
            else if (this.isTeam) return { fontSize: '14px', barHeight: '80%', annotationY: -3, labelY: -15, chartHeight: this.metric.value.length * 45 };
            else return { fontSize: '20px', barHeight: '45%', annotationY: 0, labelY: -6, chartHeight: 130 };
        },
        annotationAnchor() {
            const midPoint = (this.metric.data?.max + this.metric.data?.min) / 2;
            if (this.metric.data?.average > midPoint) return { anchor: 'end', offset: 9 };
            return { anchor: 'start', offset: -9 };
        },
        annotationText() {
            const val = this.isTime ? dateHelpers.formatDate(this.metric.data?.average) : this.metric.data?.average;
            let text;
            if (this.category === BENCHMARKS_CAT.global && !this.report) text = 'Global Monthly Average';
            else text = 'Monthly Average';
            return `${text} - ${String(val).replace('0s', '')}${this.isTime ? '' : '/month'}`;
        },
        backColor() {
            return new Array(this.chartData.series[0].data.length).fill(this.metric.color[0]);
        },
        teamColors() {
            const b = Array(this.chartData.series[0].data.length - 1).fill(this.metric.secondaryColor);
            return [...this.metric.color, ...b];
        },
        chartOptions() {
            return utils.deepMergeObjects(BENCHMARKS_CHART_OPTIONS, {
                colors: this.isTeam && !this.report ? this.teamColors : this.metric.color,
                yaxis: {
                    max: this.metric.data?.max,
                    min: this.metric.data?.min
                },
                plotOptions: {
                    bar: {
                        distributed: true,
                        borderRadius: 4,
                        barHeight: this.settings.barHeight,
                        colors: {
                            backgroundBarColors: this.isTeam && !this.report ? this.backColor : this.metric.color
                        }
                    }
                },
                annotations: {
                    position: 'front',
                    xaxis: [
                        {
                            x: this.metric.data?.average,
                            strokeDashArray: 0,
                            borderColor: '#0a1b3e',
                            offsetY: this.settings.annotationY,
                            offsetX: this.annotationAnchor.offset,
                            borderWidth: 2,
                            label: {
                                borderColor: '#0a1b3e',
                                orientation: 'horizontal',
                                textAnchor: this.annotationAnchor.anchor,
                                borderRadius: 0,
                                style: {
                                    background: '#0a1b3e',
                                    color: '#ffffff',
                                    fontWeight: 600,
                                    padding: {
                                        left: 10,
                                        right: 10,
                                        top: 6,
                                        bottom: 8
                                    }
                                },
                                offsetY: this.settings.labelY,
                                text: this.annotationText
                            }
                        }
                    ]
                },
                dataLabels: {
                    enabled: false
                }
            });
        },
        maxText() {
            if (this.metric.metric === 'average_response') return this.formatDate(this.metric.data?.max);
            else return this.metric.data?.max;
        }
    },
    methods: {
        formatDate(seconds) {
            if (seconds) return dateHelpers.formatDate(seconds);
            else return 0;
        },
        labelText(val) {
            if (this.metric.metric === 'average_response') return this.formatDate(val);
            else return val;
        },
        cutEmail(email) {
            if (email?.includes('@')) {
                const i = email.indexOf('@');
                return `${email.substr(0, i + 3)}...`;
            } else return email;
        }
    }
};
</script>
