const Wendigo = require('wendigo');

const apiEndpoints = require('./dummy_server/api_endpoints');
const configUrls = require('./config.json').urls;

describe('Onboarding', function () {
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

    describe('Onboarding flows', () => {
        beforeEach(async () => {
            const userInfoData = apiEndpoints.getEndpoint('basic', '/api/accounts/user_info');
            userInfoData.batch_done = false; // eslint-disable-line camelcase
            userInfoData.survey_onboarding = false; // eslint-disable-line camelcase
            userInfoData.is_trial = true; // eslint-disable-line camelcase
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
        });

        async function goToBatch(single = false) {
            await browser.clickText('Skip this question');
            await browser.clickText('Skip this question');
            await browser.clickText('Skip this question');
            await browser.clickText('Skip this question');
            if (!single) await browser.clickText('Skip this question');
            await browser.clickText('Confirm');
        }

        it.skip('User Onboarding Batch Loading', async () => {
            const userInfoData = apiEndpoints.getEndpoint('basic', '/api/accounts/user_info');
            // eslint-disable-next-line camelcase
            userInfoData.survey_onboarding = false;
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
            const patchMock = await browser.requests.mock('http://localhost:8021/api/accounts/onboarding-profile/', {
                method: 'PATCH'
            });

            await browser.open(configUrls.report);

            await userInfoMock.assert.called();
            await batchMock.assert.called();
            await browser.assert.element('#multi-form');

            await browser.clickTextContaining('Only one account');
            let confirmBtn = await browser.findByText('Confirm');
            await browser.click(confirmBtn[0]);
            await patchMock.waitUntilCalled();
            await browser.assert.requests.postBody({ 'team_size': '1' });

            browser.clickTextContaining('Upper Management');
            confirmBtn = await browser.findByText('Confirm');
            await browser.click(confirmBtn[0]);
            await browser.requests.waitForNextRequest('http://localhost:8021/api/accounts/onboarding-profile/');
            await browser.assert.requests.postBody({ role: 'upper_management' });

            browser.clickTextContaining('11 to 50 employees');
            confirmBtn = await browser.findByText('Confirm');
            await browser.click(confirmBtn[0]);
            await browser.requests.waitForNextRequest('http://localhost:8021/api/accounts/onboarding-profile/');
            await browser.assert.requests.postBody({ 'company_size': '11_50' });

            browser.clickTextContaining('Higher Education');
            confirmBtn = await browser.findByText('Confirm');
            await browser.click(confirmBtn[0]);
            await browser.requests.waitForNextRequest('http://localhost:8021/api/accounts/onboarding-profile/');
            await browser.assert.requests.postBody({ industry: 'higher_education' });

            browser.clickTextContaining('I want to spend less time with email');
            confirmBtn = await browser.findByText('Confirm');
            await browser.click(confirmBtn[0]);
            await browser.requests.waitForNextRequest('http://localhost:8021/api/accounts/onboarding-profile/');
            await browser.assert.requests.postBody({ 'metrics_to_improve': 'reduce_usage' });

            await browser.assert.exists('#onboarding-batch-loader');

            batchData.results[0].status = 'D';
            const batchMock2 = await browser.requests.mock('http://localhost:8021/api/accounts/batches/', {
                body: batchData,
                status: 200
            });
            await batchMock2.waitUntilCalled(1500);

            await browser.waitUntilNotVisible('#multi-form', 1000);
            await browser.assert.not.exists('#multi-form');
        });

        it('Gap batch', async () => {
            const userInfoData = apiEndpoints.getEndpoint('basic', '/api/accounts/user_info');
            userInfoData.batch_done = false; // eslint-disable-line camelcase
            userInfoData.survey_onboarding = false; // eslint-disable-line camelcase
            await browser.requests.mock('http://localhost:8021/api/accounts/user_info', {
                body: userInfoData,
                status: 200
            });

            const batchData = apiEndpoints.getEndpoint('basic', '/api/accounts/batches/');
            batchData.results[0].status = 'R';

            await browser.requests.mock('http://localhost:8021/api/accounts/batches/', {
                queryString: { kind: 'onboarding' },
                body: batchData,
                status: 200
            });
            await browser.requests.mock('http://localhost:8021/api/accounts/onboarding-profile/', {
                method: 'PATCH'
            });

            await browser.open(configUrls.report);
            const confirmBtn = await browser.findByText('Confirm');
            await browser.clickTextContaining('Only one account');
            await browser.assert.class('#multi-form .button', 'border-sb-200');
            await browser.assert.enabled(confirmBtn[0]);
            await browser.click(confirmBtn[0]);
            await goToBatch(true);

            await browser.assert.exists('#onboarding-batch');

            await browser.requests.clearMocks();
            batchData.results[0].status = 'D';
            const batchMock2 = await browser.requests.mock('http://localhost:8021/api/accounts/batches/', {
                queryString: { kind: 'onboarding' },
                body: batchData,
                status: 200
            });

            const gapBatch = Object.assign({}, batchData.results[0], { status: 'R', kind: 'onbrd_gap', id: '188e4e17-c148-4f64-a6ce-bdc4fa2d1249' });
            batchData.results[0] = gapBatch;
            const batchMock3 = await browser.requests.mock('http://localhost:8021/api/accounts/batches/', {
                queryString: { kind: 'onbrd_gap' },
                body: batchData,
                status: 200
            });

            await batchMock2.waitUntilCalled(1500);
            await batchMock3.waitUntilCalled(7000);
            await batchMock3.assert.called(1);
            await browser.requests.waitForNextRequest('http://localhost:8021/api/accounts/batches/', 6000);
            await batchMock3.assert.called(2);
        });

        it('Single User', async () => {
            await browser.assert.element('#multi-form');
            const confirmBtn = await browser.findByText('Confirm');
            await browser.assert.disabled(confirmBtn[0]);
            await browser.clickTextContaining('Only one account');
            await browser.assert.class('#multi-form .button', 'border-sb-200');
            await browser.assert.enabled(confirmBtn[0]);
            await browser.click(confirmBtn[0]);
            await browser.assert.text('#multi-form .text-sm', 'What would best describe your main goal?');
            await goToBatch(true);
        });

        it('Between 2 and 15 accounts', async () => {
            await browser.assert.element('#multi-form');
            let confirmBtn = await browser.findByText('Confirm');
            const accountsBtn = await browser.findByText('Between 2 and 15 accounts');
            await browser.assert.disabled(confirmBtn[0]);
            await browser.click(accountsBtn[0]);
            await browser.assert.enabled(confirmBtn[0]);
            await browser.click(confirmBtn[0]);
            await browser.assert.textContains('#multi-form .text-sm', "Let's grow your team!");
            confirmBtn = await browser.findByText('Confirm');
            await browser.assert.disabled(confirmBtn[0]);
        });

        it('Enterprise', async () => {
            await browser.assert.element('#multi-form');
            const confirmBtn = await browser.findByText('Confirm');
            const accountsBtn = await browser.findByText('Over 15 accounts');
            await browser.assert.disabled(confirmBtn[0]);
            await browser.click(accountsBtn[0]);
            await browser.assert.element('#side-info .warning');
            await browser.click(confirmBtn[0]);
            await browser.assert.text('#multi-form .text-sm', "Let's grow your team!");
        });
    });

    describe('Team Member', () => {
        beforeEach(async () => {
            const userInfoData = apiEndpoints.getEndpoint('basic', '/api/accounts/user_info');
            userInfoData.batch_done = false; // eslint-disable-line camelcase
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
        });
    });
});
