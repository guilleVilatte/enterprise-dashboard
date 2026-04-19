<template>
    <div id="custom-metrics-paywall">
        <div class="mx-auto text-centered">
            <div class="flex items-center">
                <h1 class="text-xl font-semibold">Custom Metrics</h1>
                <pill class="ml-3 cursor-default" type="premium" :animated="false">PRO FEATURE</pill>
            </div>
            <hr class="mt-4 mb-2 md:mb-0 mx-auto md:mt-4" />
        </div>
        <div class="flex-wrap flex justify-center">
            <div
                v-for="(customMetric, index) in metrics"
                :key="customMetric.name"
                class="my-2 md:my-4 shadow rounded has-background-gray-100 text-gray-500 custom-metric-card"
                :class="[isMobileOrTablet ? 'w-full' : 'metric-option', { 'md:mr-10': index != 2 }]"
            >
                <div class="rounded h-full flex flex-col">
                    <div class="border-bottom p-6 pb-4 flex">
                        <div class="flex-1">
                            <p class="has-text-weight-bold is-size-7 mb-0">{{ customMetric.name }}</p>
                            <p class="is-size-8">{{ customMetric.baseMetric }}</p>
                        </div>
                        <span class="flex items-center justify-center border w-10 h-10 p-2 has-text-centered rounded drop-d-menu">
                            <img class="m-8 three-dots" width="20px" src="../../../resources/static/images/icons/three_dots_disabled.svg" />
                        </span>
                    </div>
                    <div class="flex-1 p-6 pt-4 pb-4 border-bottom is-size-8">
                        <p><i class="em-icon menu-user mr-2"></i>N.º of Users: {{ customMetric.userCount }}</p>
                        <p><i class="em-icon filter mr-2"></i>Advanced Filters: {{ customMetric.filters }}</p>
                        <p><i class="em-icon response-time mr-2"></i>Notifications: {{ customMetric.notifications }}</p>
                    </div>
                    <div class="pb-4">
                        <pill :type="'example'" class="mx-6 mt-4 cursor-default">EXAMPLE METRIC</pill>
                        <p class="mx-6 mt-2 is-size-9 text-gray-800">Upgrade to create your own</p>
                    </div>
                </div>
            </div>
        </div>
        <div
            class="has-background-gray-900 rounded-md has-text-gray-300"
            :class="isMobileOrTablet ? 'is-desktop sticky mobile-banner px-4 py-4' : 'pt-10 pb-4 mt-4 px-8 grid grid-cols-2 gap-12 mx-auto'"
        >
            <div>
                <span :class="isMobileOrTablet ? 'is-size-6' : 'is-size-5'">
                    <h2 class="font-semibold">Focus on the metrics that matter</h2>
                    <h3>Upgrade to start creating your own</h3>
                </span>
                <p class="mt-2" :class="{ 'is-size-8': isMobileOrTablet }">Get the right information at the right time by saving your own metrics and setting notifications for important events.</p>
                <router-link class="button premium mt-2 py-2 px-4 md:mt-6 font-bold text-gray-900" to="/get-premium/">Upgrade to Pro</router-link>
            </div>
            <div v-if="!isMobileOrTablet" class="column pt-0 px-5">
                <div v-for="feature in features" :key="feature.title" class="flex is-size-9 mb-4">
                    <div class="circle has-background-grey-darker mr-4 mt-2 has-text-centered">
                        <img class="mt-2" width="13px" :src="feature.icon" />
                    </div>
                    <div class="flex-1">
                        <p class="m-0">
                            <b>{{ feature.title }}</b>
                        </p>
                        <p class="pr-4">{{ feature.description }}</p>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { mapGetters } from 'vuex';

import iconBell from '../../../resources/static/images/icons/bell.svg';
import iconClipboard from '../../../resources/static/images/icons/clipboard_check.svg';
import iconReport from '../../../resources/static/images/icons/filled_report.svg';
import Pill from '../../components/base/pill.vue';

export default {
    components: { Pill },
    data() {
        return {
            metrics: [
                { name: 'Support Inbox Volume', baseMetric: 'Received Emails', userCount: 3, filters: 1, notifications: 4 },
                { name: 'Sales Team Leads', baseMetric: 'Received Emails', userCount: 5, filters: 2, notifications: 4 },
                { name: 'Personal Email Goal', baseMetric: 'Received Emails', userCount: 1, filters: 0, notifications: 1 }
            ],
            features: [
                {
                    title: 'Save your most important metrics',
                    description: 'Create your own Custom Metrics with specific filters and conditions. See what happened in the past and use data to plan for what’s ahead.',
                    icon: iconClipboard
                },
                {
                    title: 'Set goals and alerts',
                    description: 'Get custom email notifications when something happens so you can take immediate action, without needing to log into Email Meter.',
                    icon: iconBell
                },
                {
                    title: 'Easily share your reports',
                    description: 'Create easy-to-understand, visual reports that you can export to  share with clients and stakeholders.',
                    icon: iconReport
                }
            ]
        };
    },
    computed: {
        ...mapGetters(['isMobileOrTablet'])
    },
    mounted() {
        window.dataLayer.push({
            event: 'customMetricsPaywall'
        });
    }
};
</script>

<style lang="scss" scoped>
@import '../../styles/variables';
$sb-600: #2157d0;
$sb-200: #abd0fd;
$gray-900: #1d1e20;
$premium: #ffd41a;
$gray-300: #e7eaee;
.metric-option {
    width: 31% !important;
    &.metric-option-hover:hover {
        box-shadow:
            0px 1px 2px rgba(0, 0, 0, 0.02),
            0px 1px 2px rgba(0, 0, 0, 0.06) !important;
    }
}
.inter {
    font-family: 'Inter', sans-serif !important;
}
.border {
    border: 1px solid #e7eaee;
}
.border-bottom {
    border-bottom: solid 1px #e7eaee;
}
.has-background-gray-900 {
    background-color: $gray-900;
}
.premium {
    background-color: $premium;
    border: none;
}
.mobile-banner {
    bottom: 9%;
}
.circle {
    border-radius: 50%;
    width: 32px;
    height: 32px;
}
.has-text-gray-300 {
    color: $gray-300;
}
</style>
