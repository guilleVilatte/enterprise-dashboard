<template>
    <div id="benchmark-card" class="has-background-white rounded" :class="{ 'mb-6': !report, 'shadow-sm': report }">
        <div class="border-bottom flex py-4 px-6">
            <div class="flex flex-1 my-auto">
                <h1 v-if="!report" class="font-bold text-sm">{{ metric.label }}</h1>
                <h1 v-else class="font-bold text-sm">Compare Yourself</h1>
                <metric-tooltip
                    :description="metric.tooltip"
                    :button-text="'Find out more'"
                    :is-bottom="false"
                    class="has-text-weight-normal has-text-centered my-auto ml-2"
                    :help-link="'https://help.emailmeter.com/'"
                ></metric-tooltip>
            </div>
            <drop-down v-if="report" :report="true" :current-category="category" @change="emitCatChange"></drop-down>
        </div>
        <span v-if="error">
            <div class="px-6" :class="report ? 'min-height-card flex' : 'py-2'">
                <div class="p-6 text-center text-gray-700 my-auto mx-auto">
                    <p v-if="!user.config.allowExternalBenchmarking" class="p-8">
                        Benchmarks needs to be activated
                        <router-link tag="a" to="/settings/benchmarking" class="text-gray-700 underline">Go To Settings</router-link>
                    </p>
                    <p v-else>Looks like there is no data for the selected period<span v-if="!report">, please select a different time period.</span></p>
                </div>
            </div>
        </span>
        <span v-else>
            <div v-if="!metric.data || loading" class="p-16">
                <spinner class="mx-auto"></spinner>
            </div>
            <span v-else>
                <div v-if="report" class="px-8 pt-4">
                    <h1 class="text-lg mb-0">
                        <span class="font-bold">{{ subtitle }} {{ isResponseTime ? '' : 'emails' }} <i class="em-icon text-10px bg-gray-400 p-1 rounded-full" :class="icon"></i></span>
                        {{ isAverage ? 'as' : 'than' }} {{ categoryText }}
                    </h1>
                </div>
                <div class="border-bottom px-6" :class="{ 'py-2': !report }">
                    <bar-graph v-if="showChart" :metric="metric" :category="category" :is-time="isResponseTime" :report="report"></bar-graph>
                    <div v-else class="p-6 text-center text-gray-700"><p>Please select at least one team member.</p></div>
                </div>
                <div class="py-4 px-6" :class="{ 'pb-6': !report }">
                    <span v-if="!report">
                        <h1 class="text-lg mb-0">
                            <span class="font-bold">{{ subtitle }} {{ isResponseTime ? '' : 'emails' }} <i class="em-icon text-10px bg-gray-400 p-1 rounded-full" :class="icon"></i></span>
                            {{ isAverage ? 'as' : 'than' }} the average
                        </h1>
                        <div class="text-xs mt-4 text-gray-600">
                            <p class="my-0">{{ insight }}</p>
                            <p class="my-0">
                                {{ minMaxText(true) }}
                            </p>
                            <p class="my-0">
                                {{ minMaxText(false) }}
                            </p>
                        </div>
                    </span>
                    <div v-else class="flex">
                        <div class="flex-1">
                            <router-link tag="button" to="/benchmarks" class="button is-small is-transparent border-gray-300 hover:text-gray-900">Explore Benchmarking</router-link>
                        </div>
                        <p class="text-gray-600 my-auto float-right text-xs">Benchmark used: {{ reportMonth }}</p>
                    </div>
                </div>
            </span>
        </span>
    </div>
</template>

<script>
import { mapGetters, mapState } from 'vuex';

import Spinner from '../../components/base/spinner.vue';
import dateHelpers from '../../utils/date_helpers';
import MetricTooltip from '../report/metrics/metric_tooltip.vue';
import BarGraph from './benchmark_chart.vue';
import DropDown from './drop_down.vue';
const PERCENTILS = {
    below: 'below',
    belowAverage: 'belowAverage',
    average: 'average',
    aboveAverage: 'aboveAverage',
    above: 'above'
};

export default {
    name: 'BenchmarkCard',
    components: { BarGraph, MetricTooltip, Spinner, DropDown },
    props: {
        report: {
            type: Boolean,
            default: false
        },
        metric: {
            type: Object,
            default: null
        },
        category: {
            type: String,
            default: null
        },
        value: {
            type: Number,
            default: 0
        },
        loading: {
            type: Boolean,
            default: false
        },
        showChart: {
            type: Boolean,
            default: true
        },
        error: {
            type: Boolean,
            default: false
        },
        categoryText: {
            type: String,
            default: null
        }
    },
    data() {
        return {
            below: false,
            belowAverage: false,
            average: false,
            aboveAverage: false,
            above: false
        };
    },
    computed: {
        ...mapGetters('user', ['isTeam']),
        ...mapState('user', ['user']),
        ...mapState('benchmark', ['reportMonth']),
        // eslint-disable-next-line complexity
        percentil() {
            if (this.value < this.metric.data.min) return PERCENTILS.below;
            if (this.metric.data.min < this.value && this.value < this.metric.data.belowAverage) return PERCENTILS.belowAverage;
            if (this.metric.data.belowAverage < this.value && this.value < this.metric.data.aboveAverage) return PERCENTILS.average;
            if (this.metric.data.aboveAverage < this.value && this.value < this.metric.data.max) return PERCENTILS.aboveAverage;
            else return PERCENTILS.above;
        },
        isResponseTime() {
            return this.metric.action === 'reply';
        },
        preSubtitle() {
            if (this.isTeam && !this.report) return 'Your team';
            else if (this.percentil === PERCENTILS.average && this.isResponseTime) return 'Your';
            else return 'You';
        },
        replyAction() {
            return this.isTeam && !this.report ? `${this.metric.action.replace('ly', 'lie')}s` : this.metric.action;
        },
        action() {
            return this.isTeam && !this.report ? `${this.metric.action}s` : this.metric.action;
        },
        isLess() {
            if (this.isResponseTime) return !(this.value < this.metric.data?.average);
            return this.value < this.metric.data?.average;
        },
        isAverage() {
            return this.percentil === PERCENTILS.average;
        },
        valueRange() {
            let addExtra;
            if (this.isLess) {
                if (this.isResponseTime) {
                    addExtra = this.percentil === PERCENTILS.above;
                } else addExtra = this.percentil === PERCENTILS.below;
                return this.belowRange(this.metric.action, addExtra);
            } else {
                if (this.isResponseTime) {
                    addExtra = this.percentil === PERCENTILS.below;
                } else addExtra = this.percentil === PERCENTILS.above;
                return this.aboveRange(this.metric.action, addExtra);
            }
        },
        subtitle() {
            if (this.isAverage) return `${this.preSubtitle} ${this.isResponseTime ? this.replyAction : this.action} as ${this.valueRange}`;
            return `${this.preSubtitle} ${this.isResponseTime ? this.replyAction : this.action}  ${this.valueRange}`;
        },
        // eslint-disable-next-line complexity
        percentilValues() {
            return {
                [PERCENTILS.below]: `${this.isResponseTime ? 'quicker' : 'less emails'} than almost ${this.isTeam ? 'every team' : 'everyone else'} in this category`,
                [PERCENTILS.belowAverage]: `${this.isResponseTime ? 'quicker' : 'less emails'} than at least 66% of ${this.isTeam ? 'other teams' : 'others'} in this category`,
                [PERCENTILS.average]: `${this.isResponseTime ? 'is' : ''} around the average ${this.isResponseTime ? '' : 'number of emails'} for this category`,
                [PERCENTILS.aboveAverage]: `${this.isResponseTime ? 'slower' : 'more emails'} than at least 66% of ${this.isTeam ? 'other teams' : 'others'} in this category`,
                [PERCENTILS.above]: `${this.isResponseTime ? 'slower' : 'more emails'} than almost ${this.isTeam ? 'every team' : 'everyone else'} in this category`
            };
        },
        insight() {
            if (this.isResponseTime) {
                if (this.percentil === PERCENTILS.average) return `${this.preSubtitle} reply time ${this.percentilInsight()} `;
                return `${this.preSubtitle} ${this.replyAction} ${this.percentilInsight()} `;
            } else return `${this.preSubtitle} ${this.action} ${this.percentilInsight()} `;
        },
        icon() {
            if (this.isAverage) return 'same';
            if (this.isLess) return 'split-arrow-down';
            else return 'split-arrow-up';
        }
    },
    methods: {
        belowRange(action, underMin = false) {
            if (!this.isResponseTime) {
                if (this.isAverage) return 'many';
                return `${underMin ? 'far' : ''} less`;
            } else {
                if (this.isAverage) return 'quickly';
                return `${underMin ? 'much' : ''} slower`;
            }
        },
        aboveRange(action, aboveMax = false) {
            if (!this.isResponseTime) {
                if (this.isAverage) return 'many';
                return `${aboveMax ? 'a lot' : ''} more`;
            } else {
                if (this.isAverage) return 'quickly';
                return `${aboveMax ? 'much' : ''} quicker`;
            }
        },
        minMaxText(min = false) {
            let adjetive;
            let val;
            if (min) {
                adjetive = this.isResponseTime ? 'quickest' : 'lowest';
                val = 'min';
            } else {
                adjetive = this.isResponseTime ? 'slowest' : 'highest';
                val = 'max';
            }
            return `The ${adjetive} in this category ${this.isResponseTime ? 'take on average ' : this.action}
                                ${this.isResponseTime ? this.formatDate(this.metric.data[val]) : this.metric.data[val]}
                                ${this.isResponseTime ? 'to reply' : 'emails/month'}`;
        },
        percentilInsight() {
            return this.percentilValues[this.percentil];
        },
        formatDate(seconds) {
            return dateHelpers.formatDate(seconds);
        },
        emitCatChange(cat) {
            this.$emit('change-current', cat);
        }
    }
};
</script>

<style lang="scss" scoped>
.text-10px {
    font-size: 10px;
}

.bg-gray-400 {
    background-color: #d0d5dd !important;
}

.border-gray-300 {
    border: 1px solid #e7eaee !important;
    &:hover {
        background: #e7eaee !important;
    }
}
</style>
