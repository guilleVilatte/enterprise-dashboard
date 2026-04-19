const Wendigo = require('wendigo');

const apiEndpoints = require('./dummy_server/api_endpoints');
const configUrls = require('./config.json').urls;
const testUtils = require('./dummy_server/utils');

describe('Premium Tier', function () {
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
        await browser.open(configUrls.report);
    });

    afterEach(async () => {
        await browser.requests.clearMocks();
    });

    after(async () => {
        await browser.close();
    });

    it('Desktop Menu Layout', async () => {
        await browser.assert.textContains('#main-menu', 'Report');
        await browser.assert.not.exists('#main-menu .push-bottom .em-icon.menu-premium');
        await browser.assert.exists('#main-menu .push-bottom .em-icon.menu-user');
        await browser.assert.exists('#main-menu .push-bottom .em-icon.menu-settings');
    });

    it('Mobile Menu Layout', async () => {
        await testUtils.mockEndpoints(browser, apiEndpoints.premium);
        await browser.requests.mock('http://localhost:8021/wafflejs', { body: testUtils.waffleWithoutYearly2020 });
        await browser.open(configUrls.report);

        await browser.setViewport({ width: 768 });

        await browser.waitFor('#main-menu .tabs');
        await browser.assert.textContains('#main-menu .tabs', 'Monthly');
        await browser.assert.textContains('#main-menu .tabs', 'Weekly');
        await browser.assert.textContains('#main-menu .tabs', 'Custom Dates');

        await browser.assert.textContains('nav.navbar .navbar-item', 'Help');
        await browser.assert.textContains('nav.navbar .navbar-item', 'My Account');
        await browser.assert.textContains('nav.navbar .navbar-item', 'Settings');
        await browser.assert.textContains('nav.navbar .navbar-item', 'Logout');
        await browser.requests.removeMock('http://localhost:8021/wafflejs');
    });

    it('ExPremium Mobile Menu layout', async () => {
        const userInfo = apiEndpoints.getEndpoint('basic', '/api/accounts/user_info');
        userInfo.permissions = {
            'can_export_to_csv': false,
            'can_referral_program': true,
            'can_custom_report': false,
            'can_login': true,
            'can_manage_teams': false,
            'can_manage_users': false,
            'sync': true,
            'can_top_interactions': false,
            'can_view_all': false,
            'can_my_account_billing': true,
            'can_business_hours': false,
            'can_access_old_data': false,
            'can_advanced_filters': false,
            'can_see_my_team': false
        };
        const userInfoMock = await browser.requests.mock('http://localhost:8021/api/accounts/user_info', {
            body: userInfo,
            method: 'GET',
            status: 200
        });
        await browser.requests.mock('http://localhost:8021/wafflejs', { body: testUtils.waffleWithoutYearly2020 });
        await browser.open(configUrls.report);

        await browser.setViewport({ width: 768 });

        await browser.waitFor('#main-menu .tabs');
        await browser.assert.textContains('#main-menu .tabs', 'Monthly');
        await browser.assert.textContains('#main-menu .tabs', 'Weekly');
        await browser.assert.textContains('#main-menu .tabs', 'Custom Dates');

        await browser.assert.textContains('nav.navbar .navbar-item', 'Help');
        await browser.assert.textContains('nav.navbar .navbar-item', 'Upgrade your plan');
        await browser.assert.textContains('nav.navbar .navbar-item', 'My Account');
        await browser.assert.textContains('nav.navbar .navbar-item', 'Settings');
        await browser.assert.textContains('nav.navbar .navbar-item', 'Logout');

        await userInfoMock.assert.called(1);
        await browser.requests.removeMock('http://localhost:8021/wafflejs');
    });

    it('ExPremium Desktop Menu Layout', async () => {
        const userInfo = apiEndpoints.getEndpoint('basic', '/api/accounts/user_info');
        userInfo.client.has_stripe_customer = true; // eslint-disable-line camelcase
        const userInfoMock = await browser.requests.mock('http://localhost:8021/api/accounts/user_info', {
            body: userInfo,
            method: 'GET',
            status: 200
        });
        await browser.open(configUrls.report);

        await browser.assert.textContains('#report-navigation', 'Monthly');
        await browser.assert.textContains('#report-navigation', 'Weekly');
        await browser.assert.textContains('#report-navigation', 'Custom Dates');
        await browser.assert.exists('#main-menu .push-bottom', 'em-icon.menu-premium');
        await browser.assert.exists('#main-menu .push-bottom', 'em-icon.menu-user');
        await browser.assert.exists('#main-menu .push-bottom', 'em-icon.menu-settings');

        await userInfoMock.assert.called(1);
    });

    it('ExPremium Custom Reports Redirect To Checkout', async () => {
        const userInfo = apiEndpoints.getEndpoint('basic', '/api/accounts/user_info');
        userInfo.client.has_stripe_customer = true; // eslint-disable-line camelcase
        const userInfoMock = await browser.requests.mock('http://localhost:8021/api/accounts/user_info', {
            body: userInfo,
            method: 'GET',
            status: 200
        });
        await browser.open(configUrls.report);

        await browser.clickText('#report-navigation', 'Custom Dates');
        await browser.waitForUrl(`${configUrls.reportCustom}`);
        await browser.assert.url(`${configUrls.reportCustom}`);
        await browser.assert.textContains('#custom-report-paywall .paywall-cta h3', 'Would you like to create a Custom Report?');

        await userInfoMock.assert.called(1);
    });

    it('Go to account', async () => {
        await browser.waitFor('#main-menu .em-icon.menu-user');
        await browser.click('#main-menu .em-icon.menu-user');
        await browser.waitForUrl(configUrls.account);
        await browser.assert.url(configUrls.account);
    });

    it('ExPremium subscription interval not null', async () => {
        await browser.open(configUrls.account);
        await browser.assert.url(configUrls.account);
        await browser.assert.not.textContains('.ml-auto , .total-amount', '/null');
    });

    it('Product pill', async () => {
        await browser.assert.textContains('.product-pill', 'PRO');
    });
});
