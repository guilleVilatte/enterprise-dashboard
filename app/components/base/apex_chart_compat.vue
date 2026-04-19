<template>
    <div ref="host" class="vue-apexcharts"></div>
</template>

<script>
import ApexCharts from 'apexcharts';
import { toRaw } from 'vue';

function plainDeep(value) {
    const v = toRaw(value);
    if (v === null || v === undefined || typeof v !== 'object') return v;
    if (Array.isArray(v)) return v.map(plainDeep);
    const out = {};
    for (const k of Object.keys(v)) {
        out[k] = plainDeep(v[k]);
    }
    return out;
}

export default {
    name: 'ApexChartCompat',
    props: {
        options: {
            type: Object,
            default: () => ({})
        },
        type: {
            type: String,
            default: ''
        },
        series: {
            type: Array,
            required: true
        },
        width: {
            type: [String, Number],
            default: '100%'
        },
        height: {
            type: [String, Number],
            default: 'auto'
        }
    },
    data() {
        return {
            chart: null,
            /** Avoid Apex destroy/render racing Vue's patch (null `component` → emitsOptions crash). */
            alive: true,
            _remountTimer: null
        };
    },
    watch: {
        options: {
            handler() {
                this.queueRemount();
            },
            deep: true,
            flush: 'post'
        },
        series: {
            handler() {
                this.queueRemount();
            },
            deep: true,
            flush: 'post'
        },
        type() {
            this.queueRemount();
        },
        width() {
            this.queueRemount();
        },
        height() {
            this.queueRemount();
        }
    },
    mounted() {
        if (typeof window !== 'undefined') window.ApexCharts = ApexCharts;
        this.alive = true;
        this.$nextTick(() => this.mountChart());
    },
    beforeUnmount() {
        this.alive = false;
        if (this._remountTimer != null) {
            clearTimeout(this._remountTimer);
            this._remountTimer = null;
        }
        this.destroyChart();
    },
    methods: {
        destroyChart() {
            if (this.chart) {
                try {
                    this.chart.destroy();
                } catch {
                    /* ignore */
                }
                this.chart = null;
            }
        },
        buildConfig() {
            const opts = plainDeep(this.options);
            const series = JSON.parse(JSON.stringify(toRaw(this.series)));
            const chartType = this.type || opts.chart?.type || 'line';
            opts.chart = Object.assign({}, { events: {} }, opts.chart || {}, {
                type: chartType,
                width: this.width,
                height: this.height
            });
            if (!opts.chart.events || typeof opts.chart.events !== 'object') opts.chart.events = {};
            opts.series = series;
            return opts;
        },
        /** First render only — keeps Vue-owned `host` stable (avoids patch/n2 null after destroy). */
        createChart(host, config) {
            try {
                const chart = new ApexCharts(host, config);
                this.chart = chart;
                chart
                    .render()
                    .then(() => {
                        if (!this.alive || this.chart !== chart) return;
                        try {
                            chart.resize();
                        } catch {
                            /* ignore */
                        }
                    })
                    .catch(err => console.error('[ApexChartCompat] render rejected', err, config));
            } catch (err) {
                console.error('[ApexChartCompat] render failed', err, config);
            }
        },
        mountChart() {
            if (!this.alive) return;
            const host = this.$refs.host;
            if (!host) return;
            const config = this.buildConfig();

            if (this.chart) {
                this.chart
                    .updateOptions(config, true, true, true)
                    .then(() => {
                        if (!this.alive || !this.chart) return;
                        try {
                            this.chart.resize();
                        } catch {
                            /* ignore */
                        }
                    })
                    .catch(err => {
                        console.error('[ApexChartCompat] updateOptions failed, remounting', err, config);
                        this.destroyChart();
                        this.$nextTick(() => {
                            if (!this.alive) return;
                            const el = this.$refs.host;
                            if (el) this.createChart(el, this.buildConfig());
                        });
                    });
                return;
            }

            this.createChart(host, config);
        },
        queueRemount() {
            if (!this.alive) return;
            if (this._remountTimer != null) clearTimeout(this._remountTimer);
            this._remountTimer = setTimeout(() => {
                this._remountTimer = null;
                if (this.alive) this.mountChart();
            }, 48);
        }
    }
};
</script>

<style scoped>
.vue-apexcharts {
    width: 100%;
    min-width: 1px;
    min-height: 80px;
}
</style>
