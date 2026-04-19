<template>
    <div v-if="$waffle.switch_is_active('yearly_report_2022') && isBatchLoaded" :class="{ 'h-full': !showReport }">
        <section class="is-flex flex-col" :class="{ 'h-full': !showReport }">
            <div class="lg:w-10/12 has-background-secondary-100 mx-auto mt-20 mb-8 p-8 is-flex rounded-md shadow flex-col md:flex-row relative">
                <div class="is-flex flex-1 md:flex-row">
                    <div class="flex-1 is-flex flex-col">
                        <div v-if="showReport" class="sm:hidden is-flex justify-end h-1/2">
                            <img class="flex-initial" src="../../resources/static/images/referral_popup_yearly_2022_arrow.svg" />
                        </div>
                        <div class="flex-auto is-flex flex-col" :class="{ 'pr-20': showReport }">
                            <div class="is-flex">
                                <pill type="" class="flex-none mb-2 text-white has-background-primary cursor-auto">2022 ANNUAL REPORT</pill>
                            </div>
                            <h1 class="is-size-2 font-semibold leading-tight">{{ !showReport ? 'You worked hard in 2022.' : 'Invite five friends and' }}</h1>
                            <p class="is-size-2 font-semibold has-text-primary leading-tight mb-4">{{ !showReport ? 'Your inbox knows the story.' : 'get a free month of Pro' }}</p>
                            <p class="is-size-6 font-medium leading-tight" :class="{ 'lg:mr-20': !showReport, 'lg:mr-6': showReport }">
                                {{
                                    !showReport
                                        ? 'Take a look at your email productivity over the last year. Celebrate what you achieved and discover what you can do to improve your habits in 2023.'
                                        : "Invite others to discover their email performance for the year. Once you've invited five friends you'll receive a free month of Email Meter Pro."
                                }}
                            </p>
                        </div>
                        <div v-if="!showReport" class="is-flex mt-8 xl:mt-0 xl:mb-3">
                            <div class="is-flex">
                                <button class="flex-1 button is-primary is-medium" :disabled="!enableShowReport" @click="triggerShowReport">
                                    <p class="is-size-6 font-bold mb-0 mr-3">Get started</p>
                                    <img src="../../resources/static/images/arrow_right.svg" />
                                </button>
                            </div>
                        </div>
                    </div>
                    <div class="flex-1 mt-6 md:mt-0 max-w-sm" :class="{ 'lg:ml-6': showReferralWidget, 'is-flex justify-end': !showReferralWidget }">
                        <invite-friends-popup
                            v-if="showReferralWidget"
                            :custom-email="true"
                            :fold="false"
                            :campaign="campaign"
                            class="shadow"
                            analytics-event="yearlyReferralInvite"
                        ></invite-friends-popup>
                        <object v-else type="image/svg+xml" data="../../resources/static/images/illustration_yearly2022_premium.svg" class="flex-initial">svg-image</object>
                    </div>
                </div>
            </div>
            <div v-if="!showReport" class="w-full has-background-white border-secondary-100 rounded-md px-8 py-6 mx-auto mt-auto mb-24 lg:mb-4">
                <div class="is-flex">
                    <span class="flex-1">{{ getLoadingMessage(yearly2022Batch.progress) }}</span>
                    <span class="has-text-weight-bold">{{ yearly2022Batch.progress | toFixed(0) }}%</span>
                </div>
                <div class="mt-2 w-full h-3px has-background-secondary-400">
                    <div class="h-full has-background-secondary-700 transition-width" :style="`width: ${yearly2022Batch.progress}%;`"></div>
                </div>
            </div>
        </section>
        <div v-if="showReport">
            <report-content :show-filters="false" :show-good-news="false" :show-csv-export="!isTrial"></report-content>
        </div>
    </div>
</template>

<script>
import { mapGetters, mapState } from 'vuex';

import BqiAPI from '../api/bqi_api';
import UserApi from '../api/user_api';
import Pill from '../components/base/pill.vue';
import InviteFriendsPopup from '../components/referral/invite_friends_popup.vue';
import ReportContent from '../components/report/report_content.vue';
import { BATCH_KINDS, BATCH_STATUS } from '../models/batch';
import DateFilter from '../models/filters/date_filter';
import METRIC_TYPE from '../models/metric_type';
import PAGE_NAMES from '../router/pages';

const APP_REFERRER = 'yearly2022';

function setYearly2022DefaultFilters(vm) {
    const user = vm.$store.state.user.user;
    const canHavePremiumMetrics = user.permissions(vm.$em.constants.USER_PERMISSIONS.canHavePremiumMetrics);
    const availableMetrics = Object.keys(METRIC_TYPE.REPORT).reduce((acc, k) => {
        return Object.assign({}, acc, canHavePremiumMetrics || !METRIC_TYPE.REPORT[k].isPremium ? { [k]: METRIC_TYPE.REPORT[k] } : {});
    }, {});
    vm.$store.dispatch('filter/changeFilters', {
        page: vm.$route.path,
        filters: { dateFilter: new DateFilter(vm.$route.meta.timestampFrom, vm.$route.meta.timestampTo) },
        metrics: availableMetrics,
        appReferrer: APP_REFERRER
    });
}

export default {
    name: 'YearlyReport2022',
    components: { InviteFriendsPopup, Pill, ReportContent },
    data() {
        return {
            campaign: 'yearly2022',
            showReport: false
        };
    },
    computed: {
        ...mapState('user', ['user']),
        ...mapGetters('batch', ['yearly2022Batch']),
        isBatchLoaded() {
            return Boolean(this.yearly2022Batch);
        },
        enableShowReport() {
            return this.yearly2022Batch?.status === BATCH_STATUS.done;
        },
        showReferralWidget() {
            return this.showReport;
        },
        isTrial() {
            return this.$store.state.user.user.isTrial;
        }
    },
    watch: {
        enableShowReport: {
            handler() {
                if (this.enableShowReport) {
                    this.waitForCampaignLoaded().then(() => {
                        if (this.$route.name !== PAGE_NAMES.year22) this.$router.replace({ name: PAGE_NAMES.year22 });
                        setYearly2022DefaultFilters(this);
                    });
                } else if (this.$route.name !== PAGE_NAMES.year22batch) this.$router.replace({ name: PAGE_NAMES.year22batch });
            },
            immediate: true
        }
    },
    async beforeMount() {
        if (!this.yearly2022Batch) {
            await UserApi.doYearly2022Batch();
            while (!this.yearly2022Batch) {
                // eslint-disable-next-line no-await-in-loop
                await this.$store.dispatch('batch/fetchBatches');
                // eslint-disable-next-line no-await-in-loop
                await new Promise((res) => setTimeout(res, 5000));
            }
        }
        this.$store.dispatch('batch/pollBatchProgress', { kind: BATCH_KINDS.yearly2022, timelapse: 5000 });
        this.$store.dispatch('referral/fetchYearly2022Suggestions');
    },
    methods: {
        getLoadingMessage(progressNumber) {
            progressNumber = progressNumber.toFixed(0);
            if (progressNumber <= 25) {
                return 'Loading your data...';
            } else if (progressNumber <= 50) {
                return 'Please wait while we load your data...';
            } else if (progressNumber <= 75) {
                return 'Analyzing your email statistics...';
            } else if (progressNumber < 100) {
                return 'Ready to see your 2022 insights?';
            }
            return 'Your annual report is ready!';
        },
        triggerShowReport() {
            this.$store.dispatch('referral/fetchYearly2022Suggestions');
            this.showReport = !this.showReport;
        },
        async waitForCampaignLoaded() {
            await new Promise((res) => setTimeout(res, 1000));
            const metricToUse = 'totalEmailsSent';
            const isReady = () => {
                const meta = this.$router.match('/year22').meta;
                return BqiAPI.doRequest(METRIC_TYPE.REPORT[metricToUse], { 'timestamp_from': meta.timestampFrom, 'timestamp_to': meta.timestampTo }, false, {
                    'X-App-Referrer': APP_REFERRER
                })
                    .then(() => true)
                    .catch(() => false);
            };

            // eslint-disable-next-line no-await-in-loop
            while (!(await isReady())) {
                // eslint-disable-next-line no-await-in-loop
                await new Promise((res) => setTimeout(res, 2000));
            }
        }
    }
};
</script>

<style lang="scss" scoped>
@import '../styles/variables';

.border-secondary-100 {
    border-style: solid;
    border-color: $secondary-100;
}

.border-secondary-300 {
    border-style: solid;
    border-color: $secondary-300;
}

.h-3px {
    height: 3px;
}

.transition-width {
    transition: width 0.5s;
}

.fadeInOut {
    opacity: 1;
    animation: fade 3s linear;
}

@keyframes fade {
    0%,
    100% {
        opacity: 0;
    }
    50% {
        opacity: 1;
    }
}
</style>
