<template>
    <div ref="host" class="vue-apexcharts"></div>
</template>

<script setup>
import ApexCharts from 'apexcharts';
import { nextTick, onBeforeUnmount, onMounted, ref, toRaw, watch } from 'vue';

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

const props = defineProps({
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
});

const host = ref(null);
const chart = ref(null);
/** Avoid Apex destroy/render racing Vue's patch (null `component` → emitsOptions crash). */
const alive = ref(true);
const remountTimer = ref(null);

function destroyChart() {
    if (chart.value) {
        try {
            chart.value.destroy();
        } catch {
            /* ignore */
        }
        chart.value = null;
    }
}

function buildConfig() {
    const opts = plainDeep(props.options);
    const series = JSON.parse(JSON.stringify(toRaw(props.series)));
    const chartType = props.type || opts.chart?.type || 'line';
    opts.chart = Object.assign({}, { events: {} }, opts.chart || {}, {
        type: chartType,
        width: props.width,
        height: props.height
    });
    if (!opts.chart.events || typeof opts.chart.events !== 'object') opts.chart.events = {};
    opts.series = series;
    return opts;
}

/** First render only — keeps Vue-owned `host` stable (avoids patch/n2 null after destroy). */
function createChart(el, config) {
    try {
        const nextChart = new ApexCharts(el, config);
        chart.value = nextChart;
        nextChart
            .render()
            .then(() => {
                if (!alive.value || chart.value !== nextChart) return;
                try {
                    nextChart.resize();
                } catch {
                    /* ignore */
                }
            })
            .catch((err) => console.error('[ApexChartCompat] render rejected', err, config));
    } catch (err) {
        console.error('[ApexChartCompat] render failed', err, config);
    }
}

function mountChart() {
    if (!alive.value) return;
    if (!host.value) return;
    const config = buildConfig();

    if (chart.value) {
        chart.value
            .updateOptions(config, true, true, true)
            .then(() => {
                if (!alive.value || !chart.value) return;
                try {
                    chart.value.resize();
                } catch {
                    /* ignore */
                }
            })
            .catch((err) => {
                console.error('[ApexChartCompat] updateOptions failed, remounting', err, config);
                destroyChart();
                nextTick(() => {
                    if (!alive.value || !host.value) return;
                    createChart(host.value, buildConfig());
                });
            });
        return;
    }

    createChart(host.value, config);
}

function queueRemount() {
    if (!alive.value) return;
    if (remountTimer.value != null) clearTimeout(remountTimer.value);
    remountTimer.value = setTimeout(() => {
        remountTimer.value = null;
        if (alive.value) mountChart();
    }, 48);
}

watch(
    () => props.options,
    () => queueRemount(),
    { deep: true, flush: 'post' }
);
watch(
    () => props.series,
    () => queueRemount(),
    { deep: true, flush: 'post' }
);
watch(
    () => props.type,
    () => queueRemount()
);
watch(
    () => props.width,
    () => queueRemount()
);
watch(
    () => props.height,
    () => queueRemount()
);

onMounted(() => {
    if (typeof window !== 'undefined') window.ApexCharts = ApexCharts;
    alive.value = true;
    nextTick(() => mountChart());
});

onBeforeUnmount(() => {
    alive.value = false;
    if (remountTimer.value != null) {
        clearTimeout(remountTimer.value);
        remountTimer.value = null;
    }
    destroyChart();
});
</script>

<style scoped>
.vue-apexcharts {
    width: 100%;
    min-width: 1px;
    min-height: 80px;
}
</style>
