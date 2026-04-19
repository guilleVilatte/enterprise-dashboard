<template>
    <section id="report" class="section">
        <div class="columns">
            <div class="column has-text-centered relative flex">
                <setting-buttons></setting-buttons>
                <div class="w-4/5">
                    <h2 class="title is-capitalized is-2 mb-2 mx-auto">{{ formattedTitle }}</h2>
                </div>
                <export-button v-if="showCsvExport" class="export-btn" export-type="report" event-name="reportCSVButton" :disabled="!hasCurrentSpan"></export-button>
            </div>
        </div>
        <div class="tile is-ancestor is-vertical">
            <div v-if="showFilters" class="tile is-parent">
                <filter-wrapper @show-content="shouldDisplayReport"></filter-wrapper>
            </div>
            <template v-if="displayReport && hasCurrentSpan && Boolean(metrics)">
                <div class="tile is-parent">
                    <report-summary></report-summary>
                </div>
                <div v-if="Boolean(summaryDiff) && showGoodNews" class="tile">
                    <good-news-card></good-news-card>
                </div>
                <div class="tile is-inline-block-tablet-only">
                    <div class="tile" :class="{ 'is-6': !$store.getters.isMobileOrTablet }">
                        <div class="tile is-parent is-6">
                            <metric-wrapper v-bind="METRICS_SETUP[METRIC_CARDS.sentHeatmap]" metric-component-name="SentHeatmap"></metric-wrapper>
                        </div>
                        <div class="tile is-parent is-6">
                            <metric-wrapper v-bind="METRICS_SETUP[METRIC_CARDS.receivedHeatmap]" metric-component-name="ReceivedHeatmap"></metric-wrapper>
                        </div>
                    </div>
                    <div class="tile is-vertical" :class="{ 'is-6': !$store.getters.isMobileOrTablet }">
                        <div class="tile">
                            <div class="tile is-parent is-12">
                                <metric-wrapper v-bind="METRICS_SETUP[METRIC_CARDS.sentHistogram]" metric-component-name="SentHistogram"></metric-wrapper>
                            </div>
                        </div>
                        <div class="tile">
                            <div class="tile is-parent is-12">
                                <metric-wrapper v-bind="METRICS_SETUP[METRIC_CARDS.receivedHistogram]" metric-component-name="ReceivedHistogram"></metric-wrapper>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="tile">
                    <div class="tile is-parent is-4">
                        <metric-wrapper v-bind="METRICS_SETUP[METRIC_CARDS.timeBeforeFirstResponse]" metric-component-name="TimeBeforeFirstResponse"></metric-wrapper>
                    </div>
                    <div class="tile is-parent is-4">
                        <metric-wrapper v-bind="METRICS_SETUP[METRIC_CARDS.responseTimeTrends]" metric-component-name="ResponseTimeTrends"></metric-wrapper>
                    </div>
                    <div class="tile is-vertical is-4">
                        <div class="tile is-parent">
                            <metric-wrapper v-bind="METRICS_SETUP[METRIC_CARDS.minReplyTime]" metric-component-name="QuickestResponse"></metric-wrapper>
                        </div>
                        <div class="tile is-parent">
                            <metric-wrapper v-bind="METRICS_SETUP[METRIC_CARDS.averageFirstResponseTime]" metric-component-name="AverageFirstResponse"></metric-wrapper>
                        </div>
                    </div>
                </div>
                <div class="tile">
                    <div class="tile is-parent is-6">
                        <metric-wrapper v-bind="METRICS_SETUP[METRIC_CARDS.emailsReplied]" metric-component-name="EmailsReplied"></metric-wrapper>
                    </div>
                    <div class="tile is-parent is-6">
                        <metric-wrapper v-bind="METRICS_SETUP[METRIC_CARDS.internalExternal]" metric-component-name="InternalExternal"></metric-wrapper>
                    </div>
                </div>
                <div class="tile">
                    <div class="tile is-parent is-3">
                        <metric-wrapper v-bind="METRICS_SETUP[METRIC_CARDS.threads]" metric-component-name="NewThreads"></metric-wrapper>
                    </div>
                    <div class="tile is-parent is-3">
                        <metric-wrapper v-bind="METRICS_SETUP[METRIC_CARDS.directMessages]" metric-component-name="DirectMessages"></metric-wrapper>
                    </div>
                    <div class="tile is-parent is-6">
                        <div class="tile is-child box has-background-primary-lighter is-flex items-center">
                            <div class="columns">
                                <div class="column is-flex items-center">
                                    <figure class="image">
                                        <img src="../../../resources/static/images/idea.png" />
                                    </figure>
                                </div>
                                <div class="column">
                                    <h3 class="title is-3 has-text-secondary">Looking for company-wide analytics?</h3>
                                    <p class="has-text-secondary mb-6">Gain insights into your team's email statistics with your company specific metrics in one centralized dashboard.</p>
                                    <a class="button is-secondary" @click="onEnterpriseCTA">Request a Demo</a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="tile is-parent">
                    <metric-wrapper v-bind="METRICS_SETUP[METRIC_CARDS.topInteractions]" metric-component-name="TopInteractions">
                        <template v-if="showCsvExport" v-slot:headerTitleAction>
                            <export-button export-type="topInteractions" event-name="export-top-interactions" :disabled="!hasCurrentSpan"></export-button>
                        </template>
                    </metric-wrapper>
                </div>
            </template>
            <spinner v-else-if="displayReport && hasCurrentSpan && !Boolean(metrics)" class="mx-auto mt-6"></spinner>
        </div>
    </section>
</template>

<script>
import { mapGetters, mapState } from 'vuex';

import Spinner from '../base/spinner.vue';
import FilterWrapper from '../filter_navbar/filter_wrapper.vue';
import METRIC_CARDS from '../report/metrics/metric_cards';
import METRICS_SETUP from '../report/metrics/metrics_setup';
import ExportButton from './export_button';
import GoodNewsCard from './metrics/good_news_card.vue';
import MetricWrapper from './metrics/metric_wrapper.vue';
import ReportSummary from './metrics/report_summary.vue';
import SettingButtons from './settings/setting_buttons_wraper.vue';

export default {
    components: {
        MetricWrapper,
        FilterWrapper,
        ReportSummary,
        GoodNewsCard,
        Spinner,
        ExportButton,
        SettingButtons
    },
    props: {
        showFilters: {
            type: Boolean,
            default: true
        },
        showGoodNews: {
            type: Boolean,
            default: true
        },
        showCsvExport: {
            type: Boolean,
            default: true
        }
    },
    data() {
        return {
            displayReport: true,
            METRICS_SETUP,
            METRIC_CARDS
        };
    },
    computed: {
        ...mapState('user', ['user']),
        ...mapGetters('team', ['firstTeam']),
        ...mapState('filter', ['metrics']),
        ...mapGetters('filter', ['summaryDiff']),
        formattedTitle() {
            let pageTitle = this.$route.meta?.reportTitle;
            if (!pageTitle) {
                pageTitle = `${this.$route.params.section} report`;

                if (!this.firstTeam || this.firstTeam.members.length === 0) {
                    pageTitle = `my ${pageTitle}`;
                }
            }
            return pageTitle;
        },
        hasCurrentSpan() {
            // Read filters by route path here (not only the Vuex getter) so this computed
            // tracks `$route` — same bug as filter/currentPageFilters had with router.currentRoute.path.
            const filters = this.$store.state.filter.filters[this.$route.path];
            if (!filters?.dateFilter) return false;
            return Boolean(filters.dateFilter.timestampTo);
        }
    },
    methods: {
        shouldDisplayReport(val) {
            this.displayReport = val;
        },
        onEnterpriseCTA() {
            window.dataLayer.push({
                event: 'enterprise_cta'
            });
            window.location = 'https://pipedrivewebforms.com/form/f5c22f48690e9f3212c2728aff812ac94360301';
        }
    }
};
</script>

<style lang="scss" scoped>
@import '../../styles/mixins';

.export-btn {
    @include desktop {
        position: absolute;
        right: 0;
        top: 0.75rem;
        margin-right: 0.75rem;
    }

    @include mobile {
        margin-top: 1rem;
    }
}
</style>
