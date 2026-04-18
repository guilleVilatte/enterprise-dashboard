import MetricType from '../../../models/metric_type';

export default {
    [MetricType.REPORT.totalEmailsSent.name]: MetricType.REPORT.totalEmailsSent.name,
    [MetricType.REPORT.totalUniqueRecipients.name]: MetricType.REPORT.totalUniqueRecipients.name,
    [MetricType.REPORT.averageResponseTime.name]: MetricType.REPORT.averageResponseTime.name,
    [MetricType.REPORT.totalEmailsReceived.name]: MetricType.REPORT.totalEmailsReceived.name,
    [MetricType.REPORT.totalUniqueSenders.name]: MetricType.REPORT.totalUniqueSenders.name,
    [MetricType.REPORT.sentHeatmap.name]: MetricType.REPORT.sentHeatmap.name,
    [MetricType.REPORT.receivedHeatmap.name]: MetricType.REPORT.receivedHeatmap.name,
    [MetricType.REPORT.sentHistogram.name]: MetricType.REPORT.sentHistogram.name,
    [MetricType.REPORT.receivedHistogram.name]: MetricType.REPORT.receivedHistogram.name,
    [MetricType.REPORT.timeBeforeFirstResponse.name]: MetricType.REPORT.timeBeforeFirstResponse.name,
    [MetricType.REPORT.minReplyTime.name]: MetricType.REPORT.minReplyTime.name,
    [MetricType.REPORT.averageFirstResponseTime.name]: MetricType.REPORT.averageFirstResponseTime.name,
    emailsReplied: 'emailsReplied',
    internalExternal: 'internalExternal',
    threads: 'threads',
    directMessages: 'directMessages',
    [MetricType.REPORT.topInteractions.name]: MetricType.REPORT.topInteractions.name,
    [MetricType.REPORT.topInteractionsByDomain.name]: MetricType.REPORT.topInteractionsByDomain.name,
    [MetricType.REPORT.responseTimeTrends.name]: MetricType.REPORT.responseTimeTrends.name
};
