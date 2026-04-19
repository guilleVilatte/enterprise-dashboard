<template>
    <apexchart class="w-full" type="area" width="100%" height="230px" :options="chartOptions" :series="chartData"></apexchart>
</template>

<script>
import utils from '../../../utils/utils';
import ReportMetricMixin from '../mixins/report_metric_mixin';
import { LINE_CHART_OPTIONS } from './chart_options';

export default {
    name: 'BaseHistogram',
    mixins: [ReportMetricMixin],
    props: {
        type: {
            type: String,
            required: true
        },
        color: {
            type: Array,
            required: true
        }
    },
    computed: {
        currentMetric() {
            return this.$props.requiredMetrics[0];
        },
        chartOptions() {
            const seriesData = this.chartData[0]?.data ?? [];
            const maxValue = seriesData.length ? Math.max(...seriesData) : 0;
            const yaxis = {};
            if (maxValue < 5 && maxValue > 0) {
                yaxis.tickAmount = maxValue;
                yaxis.max = maxValue;
                yaxis.labels = {
                    formatter: (val) => val.toFixed(0)
                };
            }

            const dates = Object.keys(this.componentMetrics[this.currentMetric.name].value).map((d) => Number.parseInt(d));

            return utils.deepMergeObjects(LINE_CHART_OPTIONS, {
                // Do not use a shared chart.group: two histograms on the report sync via
                // ApexCharts "group" and can render blank / break layout in ApexCharts 5.
                chart: { id: `${this.type}-histogram` },
                colors: this.color,
                xaxis: { type: 'category', categories: dates },
                yaxis
            });
        },
        chartData() {
            return [
                {
                    name: this.$props.type,
                    data: Object.values(this.componentMetrics[this.currentMetric.name].value)
                }
            ];
        }
    }
};
</script>
