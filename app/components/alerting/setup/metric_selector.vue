<template>
    <div class="mt-4 md:mt-24 mb-4 md:mb-8 has-text-centered">
        <div class="text-left md:text-center pl-2">
            <h1 class="is-size-4 has-text-weight-bold is-capitalized is-2 mb-2 w-4/5 md:w-full">Create your Custom Metric</h1>
            <p class="is-size-6">What part of your email activity do you want to track?</p>
        </div>
        <div class="flex flex-col mt-4 md:mt-8 mx-auto max-w-xl has-text-left">
            <div v-for="(metric, index) in metrics" id="metric-option" :key="metric.name" class="mb-2 rounded-md shadow" :class="{ 'text-gray-500': metric.disabled }">
                <div
                    class="flex items-center p-6 has-background-gray-100 rounded-t-md"
                    :class="{ 'cursor-pointer': !metric.disabled, 'rounded-b-md': !openStatus[index] }"
                    @click="onOpen(metric, index)"
                >
                    <p class="flex-1 flex items-center text-md md:text-2xl font-semibold m-0">
                        {{ metric.name }}
                        <button v-if="metric.disabled" class="button is-primary is-outlined is-size-8 ml-3 py-0 has-text-weight-bold" disabled>Coming soon</button>
                        <span v-if="metric.new" class="new-badge ml-2">NEW</span>
                    </p>

                    <i class="em-icon chevron-right transition" :class="{ 'rotate-45': openStatus[index] }"></i>
                </div>
                <!-- <transition-group name="slide-top" tag="div" :duration="1000"> -->
                <div v-if="openStatus[index]" :key="`content-${metric.name}`" class="has-background-gray-100 metric-content">
                    <hr class="m-0 has-background-gray-300" />
                    <div class="flex flex-col p-6">
                        <!-- eslint-disable-next-line vue/no-v-html -->
                        <p class="m-0 text-sm md:text-base" v-html="metric.html"></p>
                        <button class="button is-primary has-background-sb-500 has-text-weight-bold ml-auto mt-4 md:mt-8" :disabled="metric.disabled" @click="$emit('metric-selected', metric.metric)">
                            Confirm
                        </button>
                    </div>
                </div>
                <!-- </transition-group> -->
            </div>
        </div>
        <div class="text-left md:text-center mt-4 text-sm md:text-base ml-2 md:ml-0">
            <p class="has-text-grey-dark">
                Are you interested in measuring another type of metric?<br />
                <a href="https://portal.productboard.com/emailmeter/1-email-meter-feedback-board" target="_blank" class="has-text-weight-bold has-text-primary">Let us know on our suggestion board!</a>
            </p>
        </div>
    </div>
</template>

<script>
import modalsEnum from '../../../utils/modals_enum';

export default {
    name: 'MetricSelector',
    props: {
        metrics: {
            type: Array,
            required: true
        },
        showPopup: {
            type: Boolean,
            default: true
        }
    },
    data() {
        return {
            openStatus: []
        };
    },
    watch: {
        metrics: {
            handler() {
                this.openStatus = new Array(this.metrics.length).fill(false);
            },
            immediate: true
        },
        showPopup: {
            handler() {
                if (this.showPopup) {
                    this.$bus.emit(this.$bus.events.showModal, modalsEnum.customMetric, { onlyComponent: true });
                }
            },
            immediate: true
        }
    },
    mounted() {
        if (this.showPopup) {
            this.$bus.emit(this.$bus.events.showModal, modalsEnum.customMetric, { onlyComponent: true });
        }
        window.onpopstate = (event) => {
            if (event.state) this.$emit('back');
        };
        this.$emit('set-previous', 'customMetricsMenu');
    },
    methods: {
        onOpen(metric, index) {
            if (!metric.disabled) this.$set(this.openStatus, index, !this.openStatus[index]);
        }
    }
};
</script>

<style lang="scss" scoped>
.transition {
    transition: transform 0.25s ease-in-out;
}

.rotate-45 {
    transform: rotate(90deg);
}

.metric-content {
    text-align: justify;
}

.new-badge {
    background-color: #ff3377;
    padding: 0 6px;
    @apply text-2xs leading-4  text-white rounded-full;
}
</style>
