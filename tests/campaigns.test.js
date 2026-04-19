const Wendigo = require('wendigo');

const apiEndpoints = require('./dummy_server/api_endpoints');
const configUrls = require('./config.json').urls;

describe('Campaigns', function () {
    this.timeout(100000);
    /**
     * @type {Wendigo.Browser}
     */
    let browser;

    beforeEach(async () => {
        browser = await Wendigo.createBrowser();
    });

    afterEach(async () => {
        await browser.close();
    });

    it.skip('Yearly Report 2020', async () => {
        let batches = apiEndpoints.getEndpoint('basic', '/api/accounts/batches/');
        batches.results = batches.results.slice(0, 1);
        await browser.requests.mock('http://localhost:8021/api/accounts/batches/', {
            body: batches,
            method: 'GET',
            status: 200
        });
        const mock = await browser.requests.mock('http://localhost:8021/api/campaigns/yearly-report-2020/');
        await browser.open(configUrls.report);
        await browser.waitFor('.yearly-report-popup', 5000);
        await browser.assert.exists('.yearly-report-popup');
        await browser.click('.em-icon.cancel');
        await browser.waitUntilNotVisible('.yearly-report-popup');
        await browser.assert.not.exists('.yearly-report-popup');

        // eslint-disable-next-line func-style
        const editBatch = async (s, p) => {
            batches.results[0].progress = p;
            batches.results[0].status = s;
            await browser.requests.removeMock('http://localhost:8021/api/accounts/batches/');
            await browser.requests.mock('http://localhost:8021/api/accounts/batches/', {
                body: batches,
                method: 'GET',
                status: 200
            });
        };

        /* eslint-disable require-atomic-updates */
        batches = apiEndpoints.getEndpoint('basic', '/api/accounts/batches/');
        batches.results = batches.results.slice(1, 2);

        await editBatch('R', 0);

        await browser.click('.yearly-report');
        await browser.waitForUrl(configUrls.yearly2020loading);
        await browser.waitFor('#invite-friends-widget');
        await browser.assert.exists('#invite-friends-widget');
        await mock.assert.called();

        await editBatch('R', 10);
        await browser.waitForText('10%', 6000);
        await browser.assert.textContains('section > div.mt-auto span.has-text-weight-bold', '10%');
        await editBatch('R', 20);
        await browser.waitForText('20%', 6000);
        await browser.assert.textContains('section > div.mt-auto span.has-text-weight-bold', '20%');
        await editBatch('D', 100);
        await browser.waitForUrl(configUrls.yearly2020, 10000);

        await browser.waitForText('Annual Report', 6000);
        await browser.assert.textContains('h2.title', 'Annual Report');
        await browser.assert.exists('#invite-friends-widget');
        await browser.assert.not.exists('.previous-period-chip');
        await browser.assert.exists('#report > div.tile > div.tile > div.tile > div.tile > div.tile > div.box');

        await browser.click('#main-menu ul:nth-child(1) > li:nth-child(1) > a');
        await browser.waitForUrl(new RegExp(`${configUrls.reportMonthly}.*`), 5000);

        await browser.click('.yearly-report');
        await browser.waitForUrl(configUrls.yearly2020, 6000);
        await browser.waitForText('Annual Report', 6000);

        /* eslint-enable require-atomic-updates */
    });
});
