import ApiBase from './api_base';
import BenchmarkParser from './parsers/benchmark_parser';
const URL = '/api/external-benchmarking/';

const CATEGORY_ENPOINTS = ['global', 'industry', 'role', 'company_size'];
export default class BenchmarkApi extends ApiBase {
    static fetchBenchmarks(month, year, allCat) {
        const p = [];
        const monthFilter = month ? `/?year=${year}&month=${month}` : '';
        let categories;
        if (allCat) {
            categories = CATEGORY_ENPOINTS;
        } else {
            categories = [CATEGORY_ENPOINTS[0]];
        }
        categories.forEach((cat) => {
            const catUrl = URL + cat + monthFilter;
            const metricPromise = this._fetchBenchmark(catUrl);
            p.push(metricPromise);
        });
        return Promise.all(p);
    }

    static _fetchBenchmark(catUrl) {
        return this.fetchData(catUrl).then((data) => {
            return BenchmarkParser.parseBenchmark(data);
        });
    }
}
