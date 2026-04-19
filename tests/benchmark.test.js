const Wendigo = require('wendigo');

const configUrls = require('./config.json').urls;
const testUtils = require('./dummy_server/utils');
const apiEndpoints = require('./dummy_server/api_endpoints');

describe('Benchmarking', function () {
    this.timeout(20000);
    /**
     * @type {Wendigo.Browser}
     */
    let browser;

    before(async () => {
        browser = await Wendigo.createBrowser();
    });

    beforeEach(async () => {
        await browser.open(configUrls.report);
    });

    after(async () => {
        await browser.close();
    });

    it('Benchmark Settings', async () => {
        const postOnboarding = await browser.requests.mock('http://localhost:8021/api/accounts/onboarding-profile/', {
            body: {
                'team_size': '1',
                'role': 'it',
                'company_size': '1_10',
                'industry': null,
                'metrics_to_improve': null
            },
            method: 'PATCH',
            status: 200
        });
        const userInfo = apiEndpoints.getEndpoint('basic', '/api/accounts/user_info');
        const config = await browser.requests.mock('http://localhost:8021/api/accounts/user_info', {
            body: userInfo,
            method: 'PATCH',
            status: 200
        });

        await browser.open(configUrls.settingsGeneral);
        await browser.clickTextContaining('#settings-navigation', 'Benchmark Categories');
        await browser.assert.elements('.settings', 7);
        await browser.assert.disabled('button');
        await browser.click('label');
        await browser.assert.enabled('button');
        await browser.click('button');
        await postOnboarding.waitUntilCalled(1000);
        await config.waitUntilCalled(1000);
        await browser.waitFor('.notification');
        await browser.assert.textContains('.notification', 'Done! You’ve updated your benchmark settings successfully.');
    });

    it('Benchmark layout', async () => {
        await browser.waitFor('#main-menu', 'Benchmarks');
        await browser.clickTextContaining('#main-menu', 'Benchmarks');
        await browser.assert.textContains('h1', 'Email Performance Benchmarks');
        await browser.assert.element('#benchmark-wrapper');
        await browser.assert.element('#benchmark-menu');
        await browser.assert.elements('#benchmark-menu div', 4);
        await browser.assert.elements('#benchmark-card', 3);
        await browser.assert.elements('.apexcharts-canvas', 3);
    });

    it('Basic', async () => {
        await browser.waitFor('#main-menu', 'Benchmarks');
        await browser.clickTextContaining('#main-menu', 'Benchmarks');
        await browser.assert.element('#benchmark-menu');
        await browser.assert.elements('#benchmark-menu .text-gray-500', 3);
        const menuOpt = await browser.queryAll('#benchmark-menu .text-gray-500');
        await browser.click(menuOpt[0]);
        await browser.waitFor('.notification');
        await browser.assert.textContains('.notification', 'Benchmarks is a paid feature. Upgrade your account to compare your metrics with professionals similar to you.');
    });

    describe('Benchmark Team', () => {
        before(async () => {
            await testUtils.mockEndpoints(browser, apiEndpoints.team);
        });

        beforeEach(async () => {
            await browser.open(configUrls.report);
        });

        after(async () => {
            await browser.requests.clearMocks();
            await browser.clearDateMock();
        });

        it('Team', async () => {
            await browser.waitFor('#main-menu', 'Benchmarks');
            await browser.clickTextContaining('#main-menu', 'Benchmarks');
            await browser.assert.element('#drop-down');
            await browser.assert.textContains('#drop-down', '3 selected team members');
            await browser.assert.textContains('#benchmark-card', 'Team Average');
        });
    });

    describe('Benchmark Premium', () => {
        before(async () => {
            await testUtils.mockEndpoints(browser, apiEndpoints.premium);
        });

        beforeEach(async () => {
            await browser.open(configUrls.report);
        });

        after(async () => {
            await browser.requests.clearMocks();
            await browser.clearDateMock();
        });

        it('Premium', async () => {
            await browser.waitFor('#main-menu', 'Benchmarks');
            await browser.clickTextContaining('#main-menu', 'Benchmarks');
            await browser.assert.textContains('.column div', 'angry@koala.com');
            const menuOpt = await browser.queryAll('#benchmark-menu div');
            await browser.click(menuOpt[3]);
            await browser.waitFor('.modal');
            await browser.assert.textContains('p', 'Which Benchmarks should we show you?');
        });
    });
});
