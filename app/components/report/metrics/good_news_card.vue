<template>
    <div v-if="Boolean(goodNewsType) && metricsLoaded" id="share-metrics-card" class="tile is-parent colums gap-3">
        <div class="column is-half pl-0">
            <div class="box is-child flex-1 bg-secondary-200 py-4 h-full my-auto relative min-height-card">
                <p class="text-yive font-bold text-sm">{{ title }}</p>
                <div class="is-6 text-white">
                    <!-- eslint-disable-next-line -->
                    <span v-html="message" class="text-xl"></span>
                </div>
                <div class="absolute bottom-6">
                    <p class="fire my-2">🔥</p>
                    <div class="flex justify-left">
                        <a class="button is-small twitter-button mr-2 bg-secondary-400 rounded" @click="openPopup(twitterLink)">
                            <span class="mx-auto">Share on Twitter</span>
                        </a>
                        <a class="button is-small linkedin-button bg-secondary-400 rounded" @click="openPopup(linkedInLink)">
                            <span class="mx-auto">Share on LinkedIn</span>
                        </a>
                    </div>
                </div>
            </div>
        </div>
        <div class="column is-half pl-0 pb-0">
            <benchmark-report :value="benchmarkData" :loading="loading"></benchmark-report>
        </div>
    </div>
</template>

<script>
import dayjs from 'dayjs';
import { mapGetters, mapState } from 'vuex';

import { STATUS } from '../../../api/parsers/bqi_parser';
import SocialShare from '../../../api/social_share';
import MetricType from '../../../models/metric_type';
import BenchmarkUtils from '../../../utils/benchmark_utils';
import dateHelpers from '../../../utils/date_helpers';
import BenchmarkReport from './report_benchmark.vue';

const IMAGES = {
    responseTime: 'response_time_card.jpg',
    recipients: 'recipients_card.jpg',
    received: 'received_card.jpg',
    sent: 'sent_card.jpg',
    senders: 'senders_card.jpg'
};

const GOOD_NEWS_CARDS = {
    responseTime: {
        title: 'Boost your email productivity',
        description: 'How long do you take to reply to emails? What time of the day are you most productive? Get these insights and more, for free, from Email Meter.',
        image: IMAGES.responseTime
    },
    sent: {
        title: 'Boost your email productivity',
        description: 'How many emails do you send each day? What time of the day are you most productive? Get these insights and more, for free, from Email Meter.',
        image: IMAGES.sent
    },
    received: {
        title: 'Boost your email productivity',
        description: 'How many emails do you receive each day? What time of the day are you most productive? Get these insights and more, for free, from Email Meter.',
        image: IMAGES.received
    },
    recipients: {
        title: 'Boost your email productivity',
        description: 'How many people do you email each day? What time of the day are you most productive? Get these insights and more, for free, from Email Meter.',
        image: IMAGES.recipients
    },
    senders: {
        title: 'Boost your email productivity',
        description: 'How many people email you each day? What time of the day are you most productive? Get these insights and more, for free, from Email Meter.',
        image: IMAGES.senders
    }
};

const GOOD_NEWS_TYPE = {
    responseTime: 'responseTime',
    sent: 'sent',
    received: 'received',
    senders: 'senders',
    recipients: 'recipients'
};

export default {
    name: 'GoodNewsCard',
    components: { BenchmarkReport },
    data() {
        return {
            loading: false
        };
    },
    computed: {
        ...mapState('filter', ['metrics']),
        ...mapState('user', ['user']),
        ...mapGetters('filter', ['summaryDiff']),
        ...mapGetters('billing', ['isPro']),
        ...mapGetters('user', ['isTeam']),
        metricsLoaded() {
            return [
                MetricType.ALL.totalEmailsSent.name,
                MetricType.ALL.totalEmailsReceived.name,
                MetricType.ALL.totalUniqueRecipients.name,
                MetricType.ALL.totalUniqueSenders.name,
                MetricType.ALL.averageResponseTime.name
            ].every(m => {
                return this.metrics[m].status === STATUS.LOADED;
            });
        },
        benchmarkData() {
            if (this.metricsLoaded) {
                return this.metrics?.totalEmailsReceived.value;
            }
            return null;
        },
        /* eslint-disable complexity */
        goodNewsType() {
            const diff = this.summaryDiff;
            if (!diff) return null;
            if (diff.averageResponseTime <= -5 && this.metrics.averageResponseTime.value > 0) {
                return GOOD_NEWS_TYPE.responseTime;
            } else if (diff.totalEmailsSent >= 10) {
                return GOOD_NEWS_TYPE.sent;
            } else if (diff.totalEmailsReceived >= 10) {
                return GOOD_NEWS_TYPE.received;
            } else if (diff.totalUniqueRecipients >= 10) {
                return GOOD_NEWS_TYPE.recipients;
            } else if (diff.averageResponseTime < 0 && this.metrics.averageResponseTime.value > 0) {
                return GOOD_NEWS_TYPE.responseTime;
            } else if (diff.totalEmailsSent > 3) {
                return GOOD_NEWS_TYPE.sent;
            } else if (diff.totalEmailsReceived > 3) {
                return GOOD_NEWS_TYPE.received;
            } else if (diff.totalUniqueSenders > 10) {
                return GOOD_NEWS_TYPE.senders;
            } else {
                return null;
            }
        },
        /* eslint-enable complexity */
        timestampFrom() {
            return this.$store.getters['filter/currentPageFilters'].dateFilter.timestampFrom;
        },
        lastMonth() {
            return dayjs
                .unix(this.timestampFrom)
                .utc()
                .subtract(1, 'month')
                .format('MMMM');
        },
        /* eslint-disable max-len */
        message() {
            const diff = this.summaryDiff;
            const currentMonth = dayjs
                .unix(this.timestampFrom)
                .utc()
                .format('MMMM');
            switch (this.goodNewsType) {
                case GOOD_NEWS_TYPE.responseTime:
                    return `<p>You took ${this.formattedAverageResponseTime()} on average to reply to your emails in ${currentMonth}<br/><span class="text-yive">${Math.abs(
                        diff.averageResponseTime
                    )}% less than you took in ${this.lastMonth}.</span></p>`;
                case GOOD_NEWS_TYPE.sent:
                    return `<p>You sent ${this.metrics.totalEmailsSent.value} emails in total <br/><span class="text-yive">${diff.totalEmailsSent}% more compared to ${this.lastMonth}.</span></p>`;
                case GOOD_NEWS_TYPE.received:
                    return `<p>You received ${this.metrics.totalEmailsReceived.value} emails in ${currentMonth} <br/><span class="text-yive">${diff.totalEmailsReceived}% more compared to ${this.lastMonth}</span>.</p>`;
                case GOOD_NEWS_TYPE.recipients:
                    return `<p>You sent emails to ${this.metrics.totalUniqueRecipients.value} different people <br/><span class="text-yive">${diff.totalUniqueRecipients}% more compared to ${this.lastMonth}.</span></p>`;
                case GOOD_NEWS_TYPE.senders:
                    return `<p>You received emails from ${this.metrics.totalUniqueSenders.value} different people in ${currentMonth} <br/><span class="text-yive">${diff.totalUniqueSenders}% more compared to ${this.lastMonth}.</span></p>`;
                default:
                    return null;
            }
        },
        /* eslint-enable max-len */

        title() {
            switch (this.goodNewsType) {
                case GOOD_NEWS_TYPE.responseTime:
                    return 'You’re getting faster!';
                case GOOD_NEWS_TYPE.sent:
                    return 'What a month!';
                case GOOD_NEWS_TYPE.received:
                    return 'Good hustle!';
                case GOOD_NEWS_TYPE.recipients:
                    return 'Another month, another improvement!';
                case GOOD_NEWS_TYPE.senders:
                    return 'You’re in demand!';
                default:
                    return null;
            }
        },
        twitterLink() {
            const msg = this.getTwitterMessage();
            const message = `${msg}\n\n📈 Get your own email stats at @emailmeter:`;
            const shareNews = this._generateSharedNews();
            return shareNews.getLink('twitter', { 'news_name': this.goodNewsType }, message);
        },
        linkedInLink() {
            const shareNews = this._generateSharedNews();
            return shareNews.getLink('linkedin', { 'news_name': this.goodNewsType });
        }
    },
    beforeMount() {
        this.loading = true;
        const canBenchmarkCategory = this.isPro || this.isTeam || this.user.isTeamMember || this.user.isTrial;
        this.$store
            .dispatch('user/getOnboardingProfile')
            .then(() => {
                const monthFilter = BenchmarkUtils.getDateFilter();
                this.$store.commit('benchmark/setReportMonth', monthFilter.monthName);
                this.$store.dispatch('benchmark/fetchBenchmarks', { month: monthFilter.date.get('month') + 1, year: monthFilter.date.get('year'), allCat: canBenchmarkCategory });
            })
            .then(() => (this.loading = false));
    },
    methods: {
        /* eslint-disable max-len */
        getTwitterMessage() {
            const diff = this.summaryDiff;
            switch (this.goodNewsType) {
                case GOOD_NEWS_TYPE.responseTime:
                    return `An efficient month! I took an average of just ${this.formattedAverageResponseTime()} to reply to emails – that’s ${Math.abs(
                        diff.averageResponseTime
                    )}% less than I took last month 💪`;
                case GOOD_NEWS_TYPE.sent:
                    return `A very productive month! I sent ${this.metrics.totalEmailsSent.value} emails in total – that’s ${diff.totalEmailsSent}% more than last month 💪`;
                case GOOD_NEWS_TYPE.received:
                    return `That was a busy month! I received ${this.metrics.totalEmailsReceived.value} emails in total – that’s ${diff.totalEmailsReceived}% more than last month 💪`;
                case GOOD_NEWS_TYPE.recipients:
                    return `Another productive month! I sent emails to ${this.metrics.totalUniqueRecipients.value} different people – that’s ${diff.totalUniqueRecipients}% more than last month 💪`;
                case GOOD_NEWS_TYPE.senders:
                    return `That was a hectic month! I received emails from ${this.metrics.totalUniqueSenders.value} different people – that’s ${diff.totalUniqueSenders}% more than last month 💪`;
                default:
                    return null;
            }
        },
        /* eslint-enable max-len */
        formattedAverageResponseTime() {
            const parsedTime = dateHelpers.parseTime(this.metrics.averageResponseTime.value);
            const format = dateHelpers.formatTime;
            if (parsedTime.days) {
                return `${parsedTime.days}d ${format(parsedTime.hours)}h`;
            } else if (parsedTime.hours) {
                return `${parsedTime.hours}h ${format(parsedTime.minutes)}m`;
            } else {
                return `${parsedTime.minutes}m ${format(parsedTime.seconds)}s`;
            }
        },
        openPopup(link) {
            window.open(link, 'popup', 'width=600,height=600');
        },
        _generateSharedNews() {
            return new SocialShare(
                {
                    title: GOOD_NEWS_CARDS[this.goodNewsType].title,
                    image: GOOD_NEWS_CARDS[this.goodNewsType].image,
                    description: GOOD_NEWS_CARDS[this.goodNewsType].description
                },
                'socialShare'
            );
        }
    }
};
</script>

<style lang="scss" scoped>
@import '../../../styles/mixins';
@import '../../../styles/variables';

$blue-social-twitter: #1da1f2;
$blue-social-twitter-accent: #006dbf;
$blue-social-linkedin: #0077b5;
$blue-social-linkedin-accent: #005e93;
$secondary-200: #0a1b3e;
$secondary-400: #39436b;

.social-share-illustration {
    width: 70%;
}

.fire {
    font-size: 5rem !important;
}

.bg-secondary-200 {
    background: $secondary-200;
}

.bg-secondary-400 {
    background: $secondary-400 !important;
}

@mixin share-button($color, $color-accent) {
    background-color: $color;
    color: #fff;
    border: none;

    &:hover {
        background-color: $color-accent;
    }
}

.twitter-button {
    @include share-button($blue-social-twitter, $blue-social-twitter-accent);
}
.linkedin-button {
    @include share-button($blue-social-linkedin, $blue-social-linkedin-accent);
}
</style>

<style lang="scss">
$yive: #9ff9e0;

.text-yive {
    color: $yive !important;
}

.min-height-card {
    min-height: 310px !important;
}
</style>
