// TODO: sync with backend and create a JSON with all metrics, then have per page dict
import { MetricData, STATUS } from '../api/parsers/bqi_parser';
import bqiParserHelper from '../api/parsers/bqi_parser_helper';

class MetricType {
    // eslint-disable-next-line max-params
    constructor(name, { isPremium }, endpoint, parser, requestParams = {}) {
        this.name = name;
        this.isPremium = isPremium;
        this.endpoint = endpoint;
        this.requestParams = requestParams;
        this._parser = parser;
    }

    parseMetric(res) {
        return { [this.name]: new MetricData(STATUS.LOADED, this._parser(res)) };
    }
}

const REPORT = {
    totalUniqueSenders: new MetricType('totalUniqueSenders', { isPremium: false }, '/bqi/received_messages_list_by_sender', (res) => res.length),
    totalEmailsReceived: new MetricType('totalEmailsReceived', { isPremium: false }, '/bqi/total_received_emails', (res) => res[0].count),
    totalReceivedAndAnswered: new MetricType('totalReceivedAndAnswered', { isPremium: false }, '/bqi/reply_times', (res) => res[0].total_replied_emails),
    totalDirectMessages: new MetricType('totalDirectMessages', { isPremium: false }, '/bqi/received_direct_messages', (res) => bqiParserHelper.getMetricCountOrZero(res, 'message_type', 'to')),
    totalIndirectMessages: new MetricType('totalIndirectMessages', { isPremium: false }, '/bqi/received_direct_messages', (res) => bqiParserHelper.getMetricCountOrZero(res, 'message_type', 'cc')),
    totalOtherMessages: new MetricType('totalOtherMessages', { isPremium: false }, '/bqi/received_direct_messages', (res) => bqiParserHelper.getMetricCountOrZero(res, 'message_type', 'others')),
    totalInternalMessagesReceived: new MetricType('totalInternalMessagesReceived', { isPremium: false }, '/bqi/received_internal_vs_external_emails', (res) => {
        return bqiParserHelper.getMetricCountOrZero(res, 'internal_vs_external', 'internal');
    }),
    totalExternalMessagesReceived: new MetricType('totalExternalMessagesReceived', { isPremium: false }, '/bqi/received_internal_vs_external_emails', (res) => {
        return bqiParserHelper.getMetricCountOrZero(res, 'internal_vs_external', 'external');
    }),
    receivedHistogram: new MetricType('receivedHistogram', { isPremium: false }, '/bqi/received_emails_histogram', (res) => bqiParserHelper.proccessByDaySeries(res, 'unit', 'count'), {
        unit: 'days'
    }),
    totalUniqueRecipients: new MetricType('totalUniqueRecipients', { isPremium: false }, '/bqi/sent_messages_list_by_recipient', (res) => res.length),
    totalSentAndAnswered: new MetricType('totalSentAndAnswered', { isPremium: false }, '/bqi/sent_reply_times', (res) => res[0].total_replied_emails),
    totalEmailsSent: new MetricType('totalEmailsSent', { isPremium: false }, '/bqi/total_sent_emails', (res) => res[0].count),
    totalNewThreadsReplies: new MetricType('totalNewThreadsReplies', { isPremium: false }, '/bqi/new_threads', (res) => bqiParserHelper.getMetricCountOrZero(res, 'new_threads', 'replies')),
    totalNewThreads: new MetricType('totalNewThreads', { isPremium: false }, '/bqi/new_threads', (res) => bqiParserHelper.getMetricCountOrZero(res, 'new_threads', 'new_threads')),
    totalInternalMessagesSent: new MetricType('totalInternalMessagesSent', { isPremium: false }, '/bqi/sent_internal_vs_external_emails', (res) => {
        return bqiParserHelper.getMetricCountOrZero(res, 'internal_vs_external', 'internal');
    }),
    totalExternalMessagesSent: new MetricType('totalExternalMessagesSent', { isPremium: false }, '/bqi/sent_internal_vs_external_emails', (res) => {
        return bqiParserHelper.getMetricCountOrZero(res, 'internal_vs_external', 'external');
    }),
    sentHistogram: new MetricType('sentHistogram', { isPremium: false }, '/bqi/sent_emails_histogram', (res) => bqiParserHelper.proccessByDaySeries(res, 'unit', 'count'), { unit: 'days' }),
    minReplyTime: new MetricType('minReplyTime', { isPremium: false }, '/bqi/reply_times', (res) => res[0].min_reply_time),
    averageFirstResponseTime: new MetricType('averageFirstResponseTime', { isPremium: false }, '/bqi/reply_times', (res) => res[0].avg_first_reply),
    averageResponseTime: new MetricType('averageResponseTime', { isPremium: false }, '/bqi/reply_times', (res) => res[0].avg_reply_time),
    timeBeforeFirstResponse: new MetricType('timeBeforeFirstResponse', { isPremium: false }, '/bqi/reply_times_histogram', bqiParserHelper.processTimeDataSeries),
    topInteractions: new MetricType('topInteractions', { isPremium: false }, '/bqi/top_interactions', bqiParserHelper.processTopInteractionField, { 'group_by': 'address' }),
    topInteractionsByDomain: new MetricType('topInteractionsByDomain', { isPremium: false }, '/bqi/top_interactions', bqiParserHelper.processTopInteractionField, { 'group_by': 'domain' }),
    receivedHeatmap: new MetricType('receivedHeatmap', { isPremium: false }, '/bqi/received_emails_heatmap', (res) => res),
    sentHeatmap: new MetricType('sentHeatmap', { isPremium: false }, '/bqi/sent_emails_heatmap', (res) => res),
    responseTimeTrends: new MetricType('responseTimeTrends', { isPremium: true }, '/bqi/response_time_trends', (res) => bqiParserHelper.proccessByDaySeries(res, 'date', 'avg_reply_time'))
};

const CSV_EXPORT = {
    csvExport: new MetricType('csvExport', { isPremium: false }, '/bqi/csv_export', (res) => res)
};

const PREVIOUS_SUMMARY = {
    totalUniqueSenders: REPORT.totalUniqueSenders,
    totalEmailsReceived: REPORT.totalEmailsReceived,
    totalUniqueRecipients: REPORT.totalUniqueRecipients,
    totalEmailsSent: REPORT.totalEmailsSent,
    averageResponseTime: REPORT.averageResponseTime
};

const BENCHMARKING = {
    totalEmailsReceived: REPORT.totalEmailsReceived,
    totalEmailsSent: REPORT.totalEmailsSent,
    averageResponseTime: REPORT.averageResponseTime
};

const TEAM = {
    teamStats: new MetricType('teamStats', false, '/bqi/team_stats', bqiParserHelper.processTeamStats)
};

const TEAM_PAYWALL = {
    totalEmailsReceived: new MetricType('totalEmailsReceived', { isPremium: false }, '/bqi/total_received_emails', (res) => res[0].count),
    totalEmailsSent: new MetricType('totalEmailsSent', { isPremium: false }, '/bqi/total_sent_emails', (res) => res[0].count),
    averageResponseTime: REPORT.averageResponseTime,
    totalReceivedAndAnswered: new MetricType('totalReceivedAndAnswered', { isPremium: false }, '/bqi/reply_times', (res) => res[0].total_replied_emails)
};

const CUSTOM_METRICS = {
    sentHistogram: REPORT.sentHistogram,
    receivedHistogram: REPORT.receivedHistogram,
    responseTimeTrendsWeighted: new MetricType('responseTimeTrendsWeighted', { isPremium: true }, '/bqi/response_time_trends', (res) => bqiParserHelper.proccessResponseTimeTrendsWeighted(res), {
        'unit': 'days',
        'custom_metric': 'true',
        'group_by_primary_address': 'true'
    }),
    sentHistogramTeam: new MetricType('sentHistogramTeam', { isPremium: false }, '/bqi/sent_emails_histogram', (res) => bqiParserHelper.proccessByDaySeriesList(res, 'unit', 'count'), {
        unit: 'days',
        'group_by_primary_address': 'true'
    }),
    receivedHistogramTeam: new MetricType('receivedHistogramTeam', { isPremium: false }, '/bqi/received_emails_histogram', (res) => bqiParserHelper.proccessByDaySeriesList(res, 'unit', 'count'), {
        unit: 'days',
        'group_by_primary_address': 'true'
    }),
    responseTimeTrendsWeightedTeam: new MetricType(
        'responseTimeTrendsWeightedTeam',
        { isPremium: true },
        '/bqi/response_time_trends',
        (res) => bqiParserHelper.proccessResponseTimeTrendsWeightedList(res),
        {
            'unit': 'days',
            'custom_metric': 'true',
            'group_by_primary_address': 'true'
        }
    )
};

export default {
    REPORT,
    PREVIOUS_SUMMARY,
    TEAM,
    CSV_EXPORT,
    TEAM_PAYWALL,
    CUSTOM_METRICS,
    BENCHMARKING,
    TEAM_BENCHMARKING: {
        ...BENCHMARKING,
        ...TEAM
    },
    ALL: {
        ...REPORT,
        ...PREVIOUS_SUMMARY,
        ...TEAM,
        ...CSV_EXPORT,
        ...TEAM_PAYWALL,
        ...CUSTOM_METRICS
    }
};
