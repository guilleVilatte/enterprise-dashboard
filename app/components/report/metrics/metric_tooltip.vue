<template>
    <div class="tooltip-metric">
        <div v-if="isActive" class="overlay" @click="isActive = !isActive"></div>
        <span class="cursor-pointer" @click="isActive = !isActive">
            <i class="em-icon" :class="[iconType, setting ? 'is-size-6 mt-1' : 'is-size-8']"></i>
        </span>
        <div v-if="isActive" class="tooltip-container whitespace-pre-line text-gray-900" :class="{ 'is-active': isActive, 'is-top': !isBottom }">
            <span class="icon is-small close-tooltip" @click="isActive = !isActive">
                <i class="em-icon cancel is-size-9"></i>
            </span>
            <slot name="tooltip-content text-gray-900">
                <p class="has-text-centered mb-4 is-capitalized">
                    <b>{{ metricName }}</b>
                </p>
                <!-- eslint-disable-next-line vue/no-v-html -->
                <p v-if="descriptionHtml" v-html="descriptionHtml"></p>
                <p v-else class="mb-4">{{ description }}</p>
                <p v-if="!descriptionHtml" class="has-text-centered">
                    <router-link v-if="setting" class="button is-primary is-fullwidth" tag="button" to="/settings/general">
                        <p class="has-text-white font-bold">{{ buttonText }}</p>
                    </router-link>
                    <a v-else :href="helpLink" class="button is-primary is-fullwidth" target="blank" rel="noopener">{{ buttonText }}</a>
                </p>
            </slot>
        </div>
    </div>
</template>

<script>
export default {
    name: 'MetricTooltip',
    props: {
        metricName: {
            type: String,
            default: ''
        },
        description: {
            type: String,
            default: ''
        },
        descriptionHtml: {
            type: String,
            default: ''
        },
        helpLink: {
            type: String,
            default: ''
        },
        isBottom: {
            type: Boolean,
            default: true
        },
        buttonText: {
            type: String,
            default: 'Find out more'
        },
        iconType: {
            type: String,
            default: 'info'
        },
        setting: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            isActive: false
        };
    },
    beforeMount() {
        window.addEventListener('keydown', this.onKeyPress);
    },
    beforeDestroy() {
        window.removeEventListener('keydown', this.onKeyPress);
    },
    methods: {
        onKeyPress(e) {
            if (e.key === 'Escape') {
                this.isActive = false;
            }
        }
    }
};
</script>

<style lang="scss" scoped>
@import '../../../styles/variables';

.overlay {
    position: fixed;
    background-color: rgba(41, 49, 68, 0.2);
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 30;
}

.tooltip-metric {
    display: inline-block;
    position: relative;

    .tooltip-container {
        visibility: hidden;
        background-color: #fff;
        position: absolute;
        width: 300px;
        left: -143px;
        z-index: 50;
        padding: 2rem;
        border-radius: $radius;

        &.is-top {
            bottom: 110%;
        }

        &.is-active {
            visibility: visible;
        }

        &::after {
            content: ' ';
            position: absolute;
            bottom: 100%; /* At the bottom of the tooltip */
            left: 50%;
            margin-left: -5px;
            border-width: 5px;
            border-style: solid;
            border-color: transparent transparent #fff transparent;
        }

        &.is-top::after {
            top: 100% !important; /* top of the tooltip */
            transform: rotate(180deg);
        }

        .close-tooltip {
            top: 0.75rem;
            right: 0.75rem;
            position: absolute;
            cursor: pointer;
        }
    }
}
</style>
