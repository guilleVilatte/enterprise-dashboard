import dayjs from 'dayjs';

import FilterUtils from '../../models/filters/filter_utils';
import dateHelpers from '../../utils/date_helpers';
import { STATUS } from './bqi_parser';

/**
 * @enum {Record<string, {bqiName: string, isTime: boolean}>}
 */
export const BASE_METRICS = {
    totalReceivedEmails: { bqiName: 'total_received_emails', isTime: false },
    totalSentEmails: { bqiName: 'total_sent_emails', isTime: false },
    averageResponseTime: { bqiName: 'avg_response_time', isTime: true }
};

/**
 * @param {Record<number, {value: number, weight: number}>} series {timestamp: {value, weight}, ...}
 * @param {string} regroupBy DayJS startOf param
 * @returns {Record<number, {value: number, weight: number}>}
 */
function regroupDataSeriesWithWeightedAverage(series, regroupBy) {
    const sortedDates = Object.keys(series).reduce((acc, ts) => {
        const date = dayjs.unix(ts / 1000);
        const startOfMonth = date
            .utc()
            .startOf(regroupBy)
            .unix();

        return Object.assign({}, acc, {
            [ts]: startOfMonth * 1000
        });
    }, {}); // {day_ts: start_of_month_ts}

    const resultTemplate = Array.from(new Set(Object.values(sortedDates))).reduce((acc, ts) => {
        return Object.assign({}, acc, { [ts]: { value: 0, weight: 0 } });
    }, {}); // {start_of_month_ts: 0}

    const result = Object.keys(series).reduce((acc, ts) => {
        return Object.assign({}, acc, {
            [sortedDates[ts]]: {
                value: acc[sortedDates[ts]].value + series[ts].value,
                weight: acc[sortedDates[ts]].weight + 1
            }
        });
    }, resultTemplate); // {start_of_month_ts: sum(day_ts.value)}

    Object.keys(result).forEach(k => (result[k].value = result[k].value / result[k].weight));
    return result;
}

export class CustomMetric {
    /**
     * @constructor
     * @param {{id: string, baseMetric: string, queryParams: Record<string, string>}} param0
     */
    constructor({ id, name, baseMetric, queryParams, slug, modified }) {
        this.id = id;
        this.name = name;
        this.slug = slug;
        this.baseMetric = baseMetric;
        if (baseMetric)
            this.formattedBaseMetric = {
                [BASE_METRICS.totalReceivedEmails.bqiName]: 'Received Emails',
                [BASE_METRICS.totalSentEmails.bqiName]: 'Sent Emails',
                [BASE_METRICS.averageResponseTime.bqiName]: 'Average Response Time'
            }[baseMetric];
        else this.formattedBaseMetric = null;
        this.queryParams = queryParams;
        this.modified = modified;
        this.metricData = null;
        this.teamMetricData = null;
        this.previousPeriodMetricData = null;
    }

    get isTime() {
        const metric = BASE_METRICS[Object.keys(BASE_METRICS).find(k => BASE_METRICS[k].bqiName === this.baseMetric)];
        return metric.isTime;
    }

    getAlerts(allAlerts) {
        return allAlerts.filter(a => a.customMetricId === this.id);
    }

    getParsedFilters() {
        return FilterUtils.parseBqiParams(this.queryParams);
    }

    getMetricDataGroupedByDay() {
        if (!this.metricData || this.metricData.status !== STATUS.LOADED) return null;
        return this.metricData.value;
    }

    getMetricDataGroupedByMonth() {
        if (!this.metricData || this.metricData.status !== STATUS.LOADED) return null;
        if (this.isTime) return regroupDataSeriesWithWeightedAverage(this.metricData.value, 'month');
        else return dateHelpers.regroupDataSeries(this.metricData.value, 'month');
    }

    getMetricDataGroupedByWeek() {
        if (!this.metricData || this.metricData.status !== STATUS.LOADED) return null;
        if (this.isTime) return regroupDataSeriesWithWeightedAverage(this.metricData.value, 'week');
        else return dateHelpers.regroupDataSeries(this.metricData.value, 'week');
    }

    getMetricTeamDataGroupedByDay() {
        if (!this.teamMetricData || this.metricData.status !== STATUS.LOADED) return null;
        return this.teamMetricData.value;
    }

    getMetricTeamDataGroupedByMonth() {
        if (!this.teamMetricData || this.metricData.status !== STATUS.LOADED) return null;
        const data = {};
        Object.keys(this.teamMetricData.value).forEach(k => {
            if (this.isTime) data[k] = regroupDataSeriesWithWeightedAverage(this.teamMetricData.value[k], 'month');
            else data[k] = dateHelpers.regroupDataSeries(this.teamMetricData.value[k], 'month');
        });
        return data;
    }

    getMetricTeamDataGroupedByWeek() {
        if (!this.teamMetricData || this.metricData.status !== STATUS.LOADED) return null;
        const data = {};
        Object.keys(this.teamMetricData.value).forEach(k => {
            if (this.isTime) data[k] = regroupDataSeriesWithWeightedAverage(this.teamMetricData.value[k], 'week');
            else data[k] = dateHelpers.regroupDataSeries(this.teamMetricData.value[k], 'week');
        });
        return data;
    }
}

export class Alert {
    constructor({ id, customMetricId, name, triggerValue, triggerOperator, windowInSeconds, isActive, created }) {
        this.id = id;
        this.customMetricId = customMetricId;
        this.name = name;
        this.triggerValue = triggerValue;
        this.triggerOperator = triggerOperator;
        this.windowInSeconds = windowInSeconds;
        this.isActive = isActive;
        this.created = created;
    }

    static get OPERATORS() {
        return {
            GREATER: 'gt',
            GREATER_OR_EQUAL: 'gte',
            LESS: 'lt',
            LESS_OR_EQUAL: 'lte'
        };
    }

    getCustomMetric(allCustomMetrics) {
        return allCustomMetrics.find(c => c.id === this.customMetricId);
    }
}

export class AlertingParser {
    static parseCustomMetricList(raw) {
        return raw.results.map(e => new CustomMetric({ id: e.id, name: e.name, baseMetric: e.query, queryParams: e.query_params, slug: e.slug, modified: e.modified }));
    }

    static serializeCustomMetric(customMetric) {
        const queryParams = Object.keys(customMetric.queryParams)
            .filter(name => !['timestamp_from', 'timestamp_to'].includes(name)) // Just in case, because if the CM has this in backend, there is no way to remove it from frontend
            .reduce((acc, name) => {
                return Object.assign({}, acc, { [name]: decodeURIComponent(customMetric.queryParams[name]) });
            }, {});
        const data = {
            'name': customMetric.name,
            'query': customMetric.baseMetric,
            'query_params': queryParams
        };
        if (customMetric.id) data.id = customMetric.id;
        return data;
    }

    static parseAlertList(raw) {
        return raw.results.map(e => {
            return new Alert({
                id: e.id,
                customMetricId: e.custom_metric,
                name: e.name,
                triggerValue: e.value,
                triggerOperator: e.trigger_operator,
                windowInSeconds: e.window_in_seconds,
                isActive: e.is_active,
                created: e.created
            });
        });
    }

    static serializeAlert(alert) {
        const data = {
            'custom_metric': alert.customMetricId,
            'name': alert.name,
            'value': alert.triggerValue,
            'trigger_operator': alert.triggerOperator,
            'window_in_seconds': alert.windowInSeconds,
            'is_active': alert.isActive
        };
        if (alert.id) data.id = alert.id;
        return data;
    }

    static serializeAction(action) {
        const data = {
            'emails': action.emails,
            'message': action.message
        };
        if (action.id) data.id = action.id;
        return data;
    }
}

/**
 *
 * @param {CustomMetric|Alert} one
 * @param {(CustomMetric|Alert)[]} all
 * @returns {string}
 */
export function getDuplicatedName(one, all) {
    if (!all.find(m => m.name === `${one.name} - Copy`)) {
        return `${one.name} - Copy`;
    } else {
        let copyIndex = 1;
        let copyName = `${one.name} - Copy (${copyIndex})`;
        while (all.find(m => m.name === copyName)) {
            copyName = `${one.name} - Copy (${copyIndex})`;
            copyIndex += 1;
        }
        return copyName;
    }
}
