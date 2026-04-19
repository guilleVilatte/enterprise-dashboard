import BenchmarkApi from '../api/benchmark_api';

export default {
    namespaced: true,
    state: {
        benchmarks: null,
        reportMonth: null
    },
    mutations: {
        setBenchmarks(state, data) {
            state.benchmarks = data;
        },
        setReportMonth(state, data) {
            state.reportMonth = data;
        }
    },
    actions: {
        fetchBenchmarks(context, data) {
            const benchmarkData = BenchmarkApi.fetchBenchmarks(data.month, data.year, data.allCat);
            benchmarkData.then((b) => context.commit('setBenchmarks', b));
            return benchmarkData;
        }
    }
};
