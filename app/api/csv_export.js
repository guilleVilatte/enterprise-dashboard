import Papa from 'papaparse';

import ApiBase from './api_base';
import csvParser from './parsers/csv_parser';

const ENDPOINT_BQIP = process.env.ENDPOINT_BQIP;
const ASYNC_METRIC_EXPORT = {
    topInteractions: '/bqi/top_interactions_export',
    report: '/bqi/csv_export'
};

export async function asyncCvsExport(type, filters) {
    const url = `${ASYNC_METRIC_EXPORT[type]}?${filters}`;
    return ApiBase.fetchData(url, ENDPOINT_BQIP);
}

function getMetrics(metricTypes, metrics, date) {
    let headers = [];
    let data = [];
    for (const metricName in metricTypes) {
        if (Object.prototype.hasOwnProperty.call(metricTypes, metricName)) {
            headers = headers.concat(csvParser[metricName].getCsvHeaders(metrics[metricName]));
            data = data.concat(csvParser[metricName].getCsvData(metrics[metricName]) || csvParser[metricName].notLoaded || '');
        }
    }

    if (date.dateFrom) {
        const dates = [date.dateFrom, date.dateTo];
        headers.push(...['Date Range Start', 'Date Range End']);
        Object.keys(data).forEach((k) => {
            data[k].push(...dates);
        });
    }
    return {
        fields: headers,
        data: data
    };
}

export function localCsvExport(metricTypes, metrics, date = {}) {
    const formattedMetrics = getMetrics(metricTypes, metrics, date);
    const csvData = Papa.unparse({
        fields: formattedMetrics.fields,
        data: formattedMetrics.data
    });

    const csvFile = new Blob([csvData], {
        type: 'text/csv;charset=utf-8;'
    });

    if (navigator.msSaveBlob) {
        // IE11
        navigator.msSaveBlob(csvFile, 'report.csv');
    } else {
        return window.URL.createObjectURL(csvFile);
    }
}

export default { localCsvExport, asyncCvsExport };
