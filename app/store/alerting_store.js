import dayjs from 'dayjs';

import AlertingApi from '../api/alerting_api';
import MetricApi from '../api/metrics_api';
import { BASE_METRICS } from '../api/parsers/alerting_parser';
import DateFilter from '../models/filters/date_filter';
import MetricType from '../models/metric_type';

export default {
    namespaced: true,
    state: {
        customMetrics: [],
        alerts: []
    },
    mutations: {
        setCustomMetrics(state, customMetrics) {
            state.customMetrics = customMetrics;
        },
        setAlerts(state, alerts) {
            state.alerts = alerts;
        },
        setMetricData(state, { metric, metricData }) {
            const customMetric = state.customMetrics.find(m => m === metric);
            customMetric.metricData = metricData;
        },
        setTeamMetricData(state, { metric, metricData }) {
            const customMetric = state.customMetrics.find(m => m === metric);
            customMetric.teamMetricData = metricData;
        },
        setPreviousPeriodMetricData(state, { metric, metricData }) {
            const customMetric = state.customMetrics.find(m => m === metric);
            customMetric.previousPeriodMetricData = metricData;
        }
    },
    actions: {
        fetchCustomMetrics(context) {
            return AlertingApi.getCustomMetrics().then(customMetrics => {
                return context.commit('setCustomMetrics', customMetrics);
            });
        },
        fetchAlerts(context) {
            return AlertingApi.getAlerts().then(alerts => {
                return context.commit('setAlerts', alerts);
            });
        },
        setCustomMetric(context, customMetric) {
            return AlertingApi.setCustomMetric(customMetric).then(() => {
                return context.dispatch('fetchCustomMetrics');
            });
        },
        deleteCustomMetric(context, customMetric) {
            return AlertingApi.deleteCustomMetric(customMetric).then(() => {
                return context.dispatch('fetchCustomMetrics');
            });
        },
        setAlert(context, alert) {
            if (!alert.id) {
                window.dataLayer.push({
                    event: 'finishNewCustomMetricNotification'
                });
            }
            return AlertingApi.setAlert(alert).then(() => {
                return context.dispatch('fetchAlerts');
            });
        },
        deleteAlert(context, alert) {
            return AlertingApi.deleteAlert(alert).then(() => {
                return context.dispatch('fetchAlerts');
            });
        },
        getEmailAction(context, alertId) {
            return AlertingApi.getEmailAction(alertId);
        },
        setEmailAction(context, data) {
            return AlertingApi.setEmailAction(data.alertId, data.action).then(() => {
                return context.dispatch('fetchAlerts');
            });
        },
        // eslint-disable-next-line complexity
        fetchMetricData(context, { customMetric, teamView }) {
            const metricSeriesConverter = {
                [BASE_METRICS.totalReceivedEmails.bqiName]: MetricType.CUSTOM_METRICS.receivedHistogram,
                [BASE_METRICS.totalSentEmails.bqiName]: MetricType.CUSTOM_METRICS.sentHistogram,
                [BASE_METRICS.averageResponseTime.bqiName]: MetricType.CUSTOM_METRICS.responseTimeTrendsWeighted
            };
            const metricToFetch = metricSeriesConverter[customMetric.baseMetric];

            let qsFilters = '';
            let previousPeriodQsFilters = '';
            if (customMetric.queryParams.timestamp_to && customMetric.queryParams.timestamp_from) {
                qsFilters += Object.keys(customMetric.queryParams)
                    .map(k => `${k}=${customMetric.queryParams[k]}`)
                    .join('&');

                const origFrom = dayjs.unix(customMetric.queryParams.timestamp_from);
                const origTo = dayjs.unix(customMetric.queryParams.timestamp_to);
                const previousFrom = origFrom.unix() - origTo.diff(origFrom, 'seconds') - 1;
                const previousTo = origFrom
                    .clone()
                    .subtract(1, 'second')
                    .unix();
                previousPeriodQsFilters += new DateFilter(previousFrom, previousTo).bqiSerialize();
                previousPeriodQsFilters += '&';
                previousPeriodQsFilters += Object.keys(customMetric.queryParams)
                    .filter(k => !['timestamp_from', 'timestamp_to'].includes(k))
                    .map(k => `${k}=${customMetric.queryParams[k]}`)
                    .join('&');
            } else {
                const endOfPeriod = dayjs()
                    .utc()
                    .startOf('day')
                    .unix();
                const startOfPeriod = dayjs()
                    .utc()
                    .subtract(24, 'month')
                    .startOf('day')
                    .unix();
                qsFilters += new DateFilter(startOfPeriod, endOfPeriod).bqiSerialize();
                qsFilters += '&';
                qsFilters += Object.keys(customMetric.queryParams)
                    .filter(k => !['timestamp_from', 'timestamp_to'].includes(k))
                    .map(k => `${k}=${customMetric.queryParams[k]}`)
                    .join('&');
            }
            context.commit('setMetricData', { metric: customMetric, metricData: { status: 'LOADING' } });
            const metricResult = MetricApi.fetchMetrics({ [metricToFetch.name]: metricToFetch }, qsFilters);
            for (const metricName in metricResult) {
                if (Object.hasOwnProperty.call(metricResult, metricName)) {
                    metricResult[metricName].then(res => {
                        const metricData = res[metricToFetch.name];
                        context.commit('setMetricData', { metric: customMetric, metricData });
                    });
                }
            }

            if (teamView) {
                const metricSeriesConverterTeam = {
                    [BASE_METRICS.totalReceivedEmails.bqiName]: MetricType.CUSTOM_METRICS.receivedHistogramTeam,
                    [BASE_METRICS.totalSentEmails.bqiName]: MetricType.CUSTOM_METRICS.sentHistogramTeam,
                    [BASE_METRICS.averageResponseTime.bqiName]: MetricType.CUSTOM_METRICS.responseTimeTrendsWeightedTeam
                };
                const metricToFetchTeam = metricSeriesConverterTeam[customMetric.baseMetric];
                const TeamMetricResult = MetricApi.fetchMetrics({ [metricToFetchTeam.name]: metricToFetchTeam }, qsFilters);
                for (const metricName in TeamMetricResult) {
                    if (Object.hasOwnProperty.call(TeamMetricResult, metricName)) {
                        TeamMetricResult[metricName].then(res => {
                            const metricTeamData = res[metricToFetchTeam.name];
                            context.commit('setTeamMetricData', { metric: customMetric, metricData: metricTeamData });
                        });
                    }
                }
            }

            if (previousPeriodQsFilters !== '') {
                const previousPeriodMetricResult = MetricApi.fetchMetrics({ [metricToFetch.name]: metricToFetch }, previousPeriodQsFilters);
                for (const metricName in previousPeriodMetricResult) {
                    if (Object.hasOwnProperty.call(previousPeriodMetricResult, metricName)) {
                        previousPeriodMetricResult[metricName].then(res => {
                            const metricData = res[metricToFetch.name];
                            context.commit('setPreviousPeriodMetricData', { metric: customMetric, metricData });
                        });
                    }
                }
            }
        }
    }
};
