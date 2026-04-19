import ApiBase from './api_base';
import { AlertingParser } from './parsers/alerting_parser';

const ALERTING_URLS = {
    customMetrics: '/api/alerting/custom-metrics/',
    alerts: '/api/alerting/alerts/',
    emailActions: 'actions/email/'
};

export default class AlertingApi extends ApiBase {
    static getCustomMetrics() {
        return this.fetchData(`${ALERTING_URLS.customMetrics}`).then((data) => AlertingParser.parseCustomMetricList(data));
    }

    static setCustomMetric(metric) {
        return this.postData(`${ALERTING_URLS.customMetrics}${metric.id ? `${metric.id}/` : ''}`, AlertingParser.serializeCustomMetric(metric), metric.id ? 'PATCH' : 'POST');
    }

    static deleteCustomMetric(metric) {
        return this.postData(`${ALERTING_URLS.customMetrics}${metric.id}/`, AlertingParser.serializeCustomMetric(metric), 'DELETE');
    }

    static getAlerts() {
        return this.fetchData(ALERTING_URLS.alerts).then((data) => AlertingParser.parseAlertList(data));
    }

    static setAlert(alert) {
        return this.postData(`${ALERTING_URLS.alerts}${alert.id ? `${alert.id}/` : ''}`, AlertingParser.serializeAlert(alert), alert.id ? 'PATCH' : 'POST');
    }

    static deleteAlert(alert) {
        return this.postData(`${ALERTING_URLS.alerts}${alert.id}/`, AlertingParser.serializeAlert(alert), 'DELETE');
    }

    static getEmailAction(alertId) {
        return this.fetchData(`${ALERTING_URLS.alerts}${alertId}/${ALERTING_URLS.emailActions}`).then((data) => data.results[0]);
    }

    static setEmailAction(alertId, action) {
        return this.postData(
            `${ALERTING_URLS.alerts}${alertId}/${ALERTING_URLS.emailActions}${action.id ? `${action.id}/` : ''}`,
            AlertingParser.serializeAction(action),
            action.id ? 'PATCH' : 'POST'
        );
    }
}
