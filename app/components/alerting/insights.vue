<template>
    <div class="card has-background-secondary-100">
        <div class="p-6 pb-4 flex items-center">
            <h2>
                Insights
                <metric-tooltip
                    :description="'An insight calculated from your email data, so you can stay informed and take action.'"
                    :is-bottom="false"
                    :help-link="'https://help.emailmeter.com/en/article/custom-metrics-notifications-1kyuq0g'"
                    class="has-text-centered"
                ></metric-tooltip>
            </h2>
        </div>
        <hr class="m-0 has-background-grey-light" />
        <div class="px-6 pt-2 pb-4">
            <div v-for="(line, index) in lines" :key="`insight-${index}`" class="insight">
                <div class="flex items-center my-2">
                    <img src="../../../resources/static/images/icons/bulb.svg" />
                    <!-- eslint-disable-next-line vue/no-v-html -->
                    <span class="ml-2 is-size-9" v-html="line"></span>
                </div>
                <hr v-if="index !== lines.length - 1" class="m-0 has-background-grey-light" />
            </div>
        </div>
    </div>
</template>

<script>
import MetricTooltip from '../report/metrics/metric_tooltip.vue';
export default {
    name: 'Insights',
    components: {
        MetricTooltip
    },
    props: {
        lines: {
            type: Array,
            required: true
        }
    }
};
</script>
