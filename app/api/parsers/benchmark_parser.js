import { Benchmark } from '../../models/benchmark';
import utils from '../../utils/utils';

export default class Benchmarkparser {
    static parseBenchmark(data) {
        return new Benchmark({
            category: utils.camelize(data.category),
            value: data.value,
            avgReceived: data.avg_received,
            minReceived: data.min_out_received,
            maxReceived: data.max_out_received,
            p33Received: data.p33_received,
            p66Received: data.p66_received,
            avgSent: data.avg_sent,
            minSent: data.min_out_sent,
            maxSent: data.max_out_sent,
            p33Sent: data.p33_sent,
            p66Sent: data.p66_sent,
            avgResponse: data.avg_response_time,
            minAvgResponse: data.min_out_response_time,
            maxResponse: data.max_out_response_time,
            p33ResponseTime: data.p33_response_time,
            p66ResponseTime: data.p66_response_time
        });
    }
}
