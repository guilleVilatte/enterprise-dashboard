class Benchmark {
    constructor(data) {
        this.category = data.category;
        this.value = data.value;
        this.received = { 'min': data.minReceived, 'max': data.maxReceived, 'average': data.avgReceived, 'belowAverage': data.p33Received, 'aboveAverage': data.p66Received };
        this.sent = { 'min': data.minSent, 'max': data.maxSent, 'average': data.avgSent, 'belowAverage': data.p33Sent, 'aboveAverage': data.p66Sent };
        this.response = { 'min': data.minAvgResponse, 'max': data.maxResponse, 'average': data.avgResponse, 'belowAverage': data.p33ResponseTime, 'aboveAverage': data.p66ResponseTime };
    }
}

export { Benchmark };
