import { mapState } from 'vuex';

import MetricType from '../../../models/metric_type';
import METRICS_SETUP from '../metrics/metrics_setup';

export default {
    data() {
        return {
            chartColors: ['#08b545', '#0096fb'],
            greenColors: ['#08b545', '#cef0da'],
            blueColors: ['#0096fb', '#cceafe'],
            blueColors3Slices: ['#0096fb', '#8dbcfd', '#cceafe'],
            MetricType: MetricType.ALL,
            METRICS_SETUP
        };
    },
    props: {
        requiredMetrics: {
            type: Array,
            default: () => {
                return [];
            }
        }
    },
    computed: {
        ...mapState('filter', ['metrics']),
        /** Always read live store metrics (commits replace MetricData instances on load). */
        componentMetrics() {
            const req = this.requiredMetrics;
            const m = this.metrics;
            if (!req?.length || !m) return {};
            return req.reduce((acc, el) => {
                const entry = m[el.name];
                if (entry) acc[el.name] = entry;
                return acc;
            }, {});
        }
    }
};
