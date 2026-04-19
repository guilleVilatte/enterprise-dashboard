const Wendigo = require('wendigo');

const configUrls = require('./config.json').urls;

describe('Summary Diff', function () {
    this.timeout(20000);
    /**
     * @type {Wendigo.Browser}
     */
    let browser;

    beforeEach(async () => {
        browser = await Wendigo.createBrowser();
        await browser.open(configUrls.report);
    });

    afterEach(async () => {
        await browser.close();
    });

    it('Summary Chips', async () => {
        await browser.waitFor('.previous-period-chip', 10000);
        await browser.assert.elements('.previous-period-chip', 5);
        const results = [];
        for (let i = 1; i <= 5; i++) {
            results.push(browser.assert.class(`.level-item:nth-child(${i}) .previous-period-chip span > i`, 'same'));
            results.push(browser.assert.text(`.level-item:nth-child(${i}) .previous-period-chip span`, ' 0 % '));
        }
        await Promise.all(results);
        await browser.waitUntilNotVisible('#share-metrics-card');
    });

    it('Summary Chips Not Shown When No Previous Summary', async () => {
        await browser.vue.store.commit('filter/resetPreviousMetrics');
        await browser.assert.elements('.previous-period-chip', 0);
    });

    it('Summary Chips With Improvement', async () => {
        const receivedMock = await browser.requests.mock('http://localhost:8021/bqi/total_received_emails', {
            body: [{ count: 15 }]
        });
        await browser.vue.store.dispatch('filter/fetchPreviousSummary', { filters: { dateFilter: { timestampFrom: 9999999999, timestampTo: 456 } } });
        await receivedMock.waitUntilCalled();
        await browser.waitFor('.previous-period-chip', 5000);
        await browser.waitFor('.previous-period-chip.is-success', 5000);
        await browser.assert.text('.previous-period-chip span', ' 133 % ');
        await browser.assert.elements('.previous-period-chip span .em-icon.arrow-up', 1);
        await browser.assert.exists('#share-metrics-card');
        await browser.assert.text('#share-metrics-card .text-yive', 'Good hustle!');
        await browser.assert.textContains('#share-metrics-card p', 'received 35');
        await browser.assert.textContains('#share-metrics-card p', 'more compared to');
    });

    it('Summary Chips With Worse Results', async () => {
        const receivedMock = await browser.requests.mock('http://localhost:8021/bqi/total_received_emails', {
            body: [{ count: 70 }]
        });

        await browser.vue.store.dispatch('filter/fetchPreviousSummary', { filters: { dateFilter: { timestampFrom: 9999999999, timestampTo: 456 } } });
        await receivedMock.waitUntilCalled();
        await browser.waitFor('.previous-period-chip', 5000);
        await browser.waitFor('.previous-period-chip.is-danger', 5000);
        await browser.assert.text('.previous-period-chip span', ' 50 % ');
        await browser.assert.class('.previous-period-chip span > i', 'same');
        await browser.assert.not.exists('#share-metrics-card');
    });

    it('Summary Chips With Average Response Time Of 0', async () => {
        const receivedMock = await browser.requests.mock('http://localhost:8021/bqi/reply_times', {
            body: [{ 'min_reply_time': 0, 'max_reply_time': 0, 'avg_reply_time': 0, 'avg_first_reply': 0, 'total_replied_emails': 0 }]
        });
        await browser.open(configUrls.report);

        await receivedMock.waitUntilCalled();
        await browser.waitFor('.previous-period-chip', 5000);
        await browser.assert.elements('.previous-period-chip', 4);
        browser.requests.clearMocks();
    });
});
