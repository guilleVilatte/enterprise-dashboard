import MetricType from '../models/metric_type';
import Log from '../utils/log';
import { parseQueryString } from '../utils/query_params';
import BqiApi from './bqi_api';
import { MetricData, STATUS } from './parsers/bqi_parser';

export default class MetricsAPI {
    static fetchMetrics(metrics, qsFilters, appReferrer) {
        const filterParams = parseQueryString(qsFilters);

        return Object.keys(metrics).reduce((acc, metricName) => {
            const allParams = Object.assign({}, filterParams, MetricType.ALL[metricName].requestParams);
            const metricPromise = this._fetchMetric(metricName, allParams, 0, appReferrer);
            acc[metricName] = metricPromise;
            return acc;
        }, {});
    }

    static _fetchMetric(metricName, filterParams, retry = 0, appReferrer = undefined) {
        const extraHeaders = {};
        if (appReferrer) extraHeaders['X-App-Referrer'] = appReferrer;

        return BqiApi.doRequest(MetricType.ALL[metricName], filterParams, false, extraHeaders)
            .then((res) => MetricType.ALL[metricName].parseMetric(res))
            .catch(({ debug }) => {
                Log.error(new Error('Failed to load metric'), {
                    ...debug,
                    metric: metricName
                });
                if (retry < 1) {
                    return this._fetchMetric(metricName, filterParams, retry + 1, appReferrer);
                } else {
                    return { [metricName]: new MetricData(STATUS.ERROR) };
                }
            });
    }
}
