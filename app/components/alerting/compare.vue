<template>
    <div class="card has-background-transparent">
        <div v-if="hasTitleBar" class="py-4 px-6 items-center flex has-background-secondary-100 border-bottom rounded-t">
            <p class="has-text-weight-bold is-size-7 m-0">{{ customMetric.name }} per {{ capitalize(period) }} (Average)</p>
            <metric-tooltip
                :description="tooltipText()"
                :button-text="'Find out more'"
                :is-bottom="false"
                :help-link="'https://help.emailmeter.com/en/article/custom-metrics-notifications-1kyuq0g'"
                class="has-text-centered ml-2"
            ></metric-tooltip>
        </div>
        <div class="has-background-secondary-100 p-6 flex chip-container rounded-b" :class="{ 'flex-wrap has-text-centered': isMobileOrTablet }">
            <div v-for="(item, index) of items" :key="item.title" class="mx-8 mb-2 p-0 md:mx-1 chip flex-1 flex flex-col has-text-centered">
                <span class="is-size-9">{{ item.title }}</span>

                <span v-if="!customMetric.isTime" class="my-2 text-xl has-text-weight-bold">{{ item.value }}</span>
                <div v-else class="my-2 flex w-9/12 mx-auto">
                    <div class="flex-1 flex flex-col">
                        <span class="text-xl has-text-weight-bold">{{
                            parseSeconds(item.value)
                                .values[0].toString()
                                .padStart(2, '0')
                        }}</span>
                        <span class="text-2xs">{{ parseSeconds(item.value).labels[0] }}</span>
                    </div>
                    <div v-if="parseSeconds(item.value).values[1]" class="flex-1 flex flex-col">
                        <span class="text-xl has-text-weight-bold">{{
                            parseSeconds(item.value)
                                .values[1].toString()
                                .padStart(2, '0')
                        }}</span>
                        <span class="text-2xs">{{ parseSeconds(item.value).labels[1] }}</span>
                    </div>
                </div>

                <span v-if="item.increment !== undefined" class="is-size-9" :class="richIncrements[index].good ? 'is-success' : richIncrements[index].neutral ? 'is-sb-500' : 'is-danger'"
                    ><i class="mr-1 em-icon" :class="richIncrements[index].more ? 'arrow-up' : richIncrements[index].less ? 'arrow-down' : 'same'"></i
                    >{{ richIncrements[index].neutral ? '' : `${richIncrements[index].abs}%` }}</span
                >
            </div>
        </div>
    </div>
</template>

<script>
import { mapGetters } from 'vuex';

import { BASE_METRICS } from '../../api/parsers/alerting_parser';
import DateHelpers from '../../utils/date_helpers';
import MetricTooltip from '../report/metrics/metric_tooltip.vue';

export default {
    name: 'Compare',
    components: {
        MetricTooltip
    },
    props: {
        /** @type {{title: string, value: number, increment: number?, isTime: boolean?}[]} */
        items: {
            type: Array,
            required: true
        },
        customMetric: {
            type: Object,
            required: true
        },
        period: {
            type: String,
            default: null
        }
    },
    computed: {
        ...mapGetters(['isMobileOrTablet']),
        richIncrements() {
            return this.items.map(e => this.rate(e.increment));
        },
        hasTitleBar() {
            return {
                [BASE_METRICS.totalReceivedEmails.bqiName]: true,
                [BASE_METRICS.totalSentEmails.bqiName]: true,
                [BASE_METRICS.averageResponseTime.bqiName]: false
            }[this.customMetric.baseMetric];
        }
    },
    methods: {
        tooltipText() {
            return {
                [BASE_METRICS.totalReceivedEmails.bqiName]: `See how the average number of emails you receive a ${this.period} has changed over the last 24 months.`,
                [BASE_METRICS.totalSentEmails.bqiName]: `See how the average number of emails you send a ${this.period} has changed over the last 24 months.`
            }[this.customMetric.baseMetric];
        },
        capitalize(name) {
            return name[0].toUpperCase() + name.slice(1);
        },
        /**
         * @param {number} secs
         */
        // eslint-disable-next-line complexity
        parseSeconds(secs) {
            const { days, hours, minutes, seconds } = DateHelpers.parseTime(secs);
            if (days > 0) return { values: [days, hours], labels: [days > 1 ? 'days' : 'day', hours > 1 ? 'hours' : 'hour'] };
            else if (hours > 0) return { values: [hours, minutes], labels: [hours > 1 ? 'hours' : 'hour', 'minutes'] };
            else if (minutes > 0) return { values: [minutes, seconds], labels: [minutes > 1 ? 'minutes' : 'minute', seconds > 1 ? 'seconds' : ' second'] };
            else return { values: [seconds], labels: ['seconds'] };
        },
        rate(increment) {
            const floatIncrement = Number.parseFloat(increment);

            if (this.customMetric.isTime)
                return {
                    good: floatIncrement < 0,
                    bad: floatIncrement > 0,
                    neutral: floatIncrement === 0,
                    more: floatIncrement > 0,
                    less: floatIncrement < 0,
                    abs: Math.abs(floatIncrement)
                };
            else
                return {
                    good: floatIncrement > 0,
                    bad: floatIncrement < 0,
                    neutral: floatIncrement === 0,
                    more: floatIncrement > 0,
                    less: floatIncrement < 0,
                    abs: Math.abs(floatIncrement)
                };
        }
    }
};
</script>

<style lang="scss" scoped>
.is-success {
    color: #04c871;
}

.is-sb-500 {
    color: #2e72f3;
}

.is-danger {
    color: #e03e4e;
}

.tool-tip {
    width: 304px;
    height: 170px;
    bottom: 100%;
    left: -136px;
}
.border-bottom {
    border: 1px solid #e7eaee;
}
</style>
