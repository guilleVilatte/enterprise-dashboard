const Wendigo = require('wendigo');

const apiEndpoints = require('./dummy_server/api_endpoints');
const configUrls = require('./config.json').urls;
const testUtils = require('./dummy_server/utils');

describe('Base App', function () {
    this.timeout(20000);
    /**
     * @type {Wendigo.Browser}
     */
    let browser;

    before(async () => {
        browser = await Wendigo.createBrowser();
    });

    afterEach(async () => {
        await browser.requests.clearMocks();
    });

    after(async () => {
        await browser.close();
    });

    describe('Basic User', () => {
        it('Unauthenticated User Redirect To Login', async () => {
            const userInfoMock = await browser.requests.mock('http://localhost:8021/api/accounts/user_info', {
                status: 403
            });

            await browser.open(configUrls.report);

            userInfoMock.assert.called(1);
            await browser.assert.url('http://localhost:8021/login/basic?next=http%3A%2F%2Flocalhost%3A8021%2Freport%2Fmonthly');
        });

        it('User Onboarding Batch Loading But Onboarding Form is On', async () => {
            const userInfoData = apiEndpoints.getEndpoint('basic', '/api/accounts/user_info');
            userInfoData.batch_done = false; // eslint-disable-line camelcase
            // eslint-disable-next-line dot-notation
            userInfoData.survey_onboarding = false; // eslint-disable-line camelcase
            const userInfoMock = await browser.requests.mock('http://localhost:8021/api/accounts/user_info', {
                body: userInfoData,
                status: 200
            });

            const batchData = apiEndpoints.basic['/api/accounts/batches/'];
            batchData.results[0].status = 'R';

            const batchMock = await browser.requests.mock('http://localhost:8021/api/accounts/batches/', {
                body: batchData,
                status: 200
            });

            await browser.open(configUrls.report);

            await userInfoMock.assert.called();
            await batchMock.assert.called();
            await browser.assert.element('#multi-form');

            batchData.results[0].status = 'D';
            const batchMock2 = await browser.requests.mock('http://localhost:8021/api/accounts/batches/', {
                body: batchData,
                status: 200
            });
            await batchMock2.waitUntilCalled(1500);

            await browser.assert.exists('#multi-form');
        });

        it("Old user but didn't complete the onboarding form", async () => {
            const userInfoData = apiEndpoints.getEndpoint('basic', '/api/accounts/user_info');
            userInfoData.survey_onboarding = false; // eslint-disable-line camelcase

            const userInfoMock = await browser.requests.mock('http://localhost:8021/api/accounts/user_info', {
                body: userInfoData,
                status: 200
            });

            await browser.open(configUrls.report);
            await userInfoMock.assert.called();
            await browser.assert.exists('#multi-form');
            await browser.assert.textContains('.modal-content p', 'Before returning to Email Meter...');
            await browser.assert.not.exists('progress');
        });
    });

    describe('Premium User', () => {
        it('Batch Loading', async () => {
            await testUtils.mockEndpoints(browser, apiEndpoints.premium);

            const batchData = apiEndpoints.premium['/api/accounts/batches/'];
            batchData.results[0].status = 'R';

            const batchMock = await browser.requests.mock('http://localhost:8021/api/accounts/batches/', {
                body: batchData,
                status: 200
            });

            await browser.open(configUrls.report);

            await batchMock.assert.called();
            await browser.waitFor('.notification.is-premium');
            await browser.assert.visible('.notification.is-premium');

            batchData.results[0].status = 'D';
            batchData.results[0].progress = 100;
            const batchMock2 = await browser.requests.mock('http://localhost:8021/api/accounts/batches/', {
                body: batchData,
                status: 200
            });

            await batchMock2.waitUntilCalled(8000);
            await browser.waitUntilNotVisible('.notification.is-premium', 4000);
            await browser.assert.not.exists('.notification.is-premium');
        });
    });
});
