const Wendigo = require('wendigo');

const apiEndpoints = require('./dummy_server/api_endpoints');
const configUrls = require('./config.json').urls;
const testUtils = require('./dummy_server/utils');
const configPremium = require('./dummy_server/config_premium');

describe('Premium Trial Tier', function () {
    this.timeout(10000);
    /**
     * @type {Wendigo.Browser}
     */
    let browser;

    before(async () => {
        browser = await Wendigo.createBrowser();
    });

    beforeEach(async () => {
        await testUtils.mockEndpoints(browser, apiEndpoints.premium);
        await browser.requests.removeMock('/api/accounts/user_info');
        const trialUserInfo = Object.assign(JSON.parse(JSON.stringify(configPremium.api['/api/accounts/user_info'])), { 'is_trial': true });
        // eslint-disable-next-line camelcase
        await browser.requests.mock('http://localhost:8021/api/accounts/user_info', { body: trialUserInfo });
        await browser.open(configUrls.report);
    });

    afterEach(async () => {
        await browser.requests.clearMocks();
    });

    after(async () => {
        await browser.close();
    });

    it('Trial badge is shown', async () => {
        await browser.waitFor('#page > nav .product-pill.trial', 5000);
        await browser.assert.exists('#page > nav .product-pill.trial');
        await browser.assert.textContains('#page > nav .product-pill.trial', 'TRIAL');
    });

    it('CSV Export is enabled', async () => {
        const reportCsvExportMock = await browser.requests.mock('http://localhost:8021/bqi/csv_export', {
            body: { result: 'ok', cached: false },
            status: 200
        });
        await browser.assert.exists('#report > div.columns > div > button.is-primary.is-outlined');
        await browser.click('#report > div.columns > div > button.is-primary.is-outlined');
        await browser.waitFor('.modal-content');
        await reportCsvExportMock.waitUntilCalled();
        await browser.assert.textContains('.modal-content div > p', 'Great! Your CSV file is being preprared');
    });

    it('2 years message is always shown', async () => {
        await browser.open(configUrls.reportWeekly);
        await browser.waitFor('.filter-bar', 2000);
        await browser.click('.filter-bar');
        await browser.assert.textContains('.filters-container #date-filter', 'Upgrade your plan to access two years of historical email');

        await browser.open(configUrls.reportMonthly);
        await browser.waitFor('.filter-bar', 2000);
        await browser.click('.filter-bar');
        await browser.assert.textContains('.filters-container #date-filter', 'Upgrade your plan to access two years of historical email');

        await browser.open(configUrls.reportCustom);
        await browser.waitFor('.filter-bar', 2000);
        await browser.click('.filter-bar');
        await browser.assert.textContains('.filters-container #date-filter', 'Upgrade your plan to access two years of historical email');
    });

    it('Product pill', async () => {
        await browser.assert.textContains('.product-pill', 'TRIAL');
    });
});
