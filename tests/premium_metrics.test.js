const Wendigo = require('wendigo');
const apiEndpoints = require('./dummy_server/api_endpoints');

const configUrls = require('./config.json').urls;
const testUtils = require('./dummy_server/utils');

describe('Premium Metrics', function () {
    this.timeout(20000);

    /**
     * @type {Wendigo.Browser}
     */
    let browser;
    before(async () => {
        browser = await Wendigo.createBrowser();
    });

    after(async () => {
        await browser.close();
    });

    describe('Basic user Premium metrics', () => {
        beforeEach(async () => {
            await browser.open(configUrls.report);
        });

        it('Basic user premium metric', async () => {
            await browser.assert.element('#report .box #trends_mock');
        });
    });

    describe('Premium user Premium metrics', () => {
        beforeEach(async () => {
            await testUtils.mockEndpoints(browser, apiEndpoints.premium);
            const userInfo = apiEndpoints.getEndpoint('basic', '/api/accounts/user_info');
            userInfo.permissions = {
                'can_have_premium_metrics': true
            };
            await browser.open(configUrls.report);
        });

        afterEach(async () => {
            await browser.requests.clearMocks();
        });

        it('Premium enough data premium metric', async () => {
            await browser.waitFor('#report .box #response_time_trends', 5000);
        });

        it('Premium not enough data for premium metric', async () => {
            const mockUrl = 'http://localhost:8021/bqi/response_time_trends';
            await browser.requests.removeMock(mockUrl);
            await browser.requests.mock(mockUrl, {
                body: [
                    {
                        'date': '20200410',
                        'avg_reply_time': 0
                    }
                ],
                status: 200
            });
            await browser.open(configUrls.report);
            await browser.wait(1000);
            await browser.waitFor('.has-text-unavailable', 5000);
            await browser.assert.textContains('#report .has-background-unavailable-light', "There's not enough data to display this graph correctly");
        });
    });
});
