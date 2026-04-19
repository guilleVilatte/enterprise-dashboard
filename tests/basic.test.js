const Wendigo = require('wendigo');

const configUrls = require('./config.json').urls;
const waffleWithoutYearly2020 = require('./dummy_server/utils').waffleWithoutYearly2020;

describe('Basic Tier', function () {
    this.timeout(10000);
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

    it('Custom Report Redirects to Get Premium', async () => {
        await browser.open(configUrls.reportCustom);
        await browser.clickText('#report-navigation', 'Custom Dates');
        await browser.waitForUrl(`${configUrls.reportCustom}`);
        await browser.assert.url(`${configUrls.reportCustom}`);
        await browser.assert.textContains('#custom-report-paywall .paywall-cta h3', 'Would you like to create a Custom Report?');
    });

    it('Change Report Timestamps Redirects to Get Premium', async () => {
        const openURL = `${configUrls.reportMonthly}?timestamp_from=123&timestamp_to=123`;
        await browser.open(openURL);
        await browser.waitForUrl(configUrls.reportCustom);
        await browser.assert.url(configUrls.reportCustom);
        await browser.assert.textContains('#custom-report-paywall .paywall-cta h3', 'Would you like to create a Custom Report?');
    });

    it('Desktop Menu Layout', async () => {
        await browser.assert.textContains('#main-menu', 'Report');
        await browser.assert.textContains('#main-menu', 'My Team');
        await browser.waitFor('#main-menu .push-bottom .em-icon.menu-gift');
        await browser.assert.exists('#main-menu .push-bottom .em-icon.menu-gift');
        await browser.assert.not.exists('#main-menu .push-bottom .em-icon.menu-user');
        await browser.assert.exists('#main-menu .push-bottom .em-icon.menu-settings');
    });

    it('Desktop Reports Navigation', async () => {
        await browser.assert.textContains('#report-navigation', 'Monthly');
        await browser.assert.textContains('#report-navigation', 'Weekly');
        await browser.assert.textContains('#report-navigation', 'Custom Dates');
    });

    it('Mobile Menu Layout', async () => {
        await browser.requests.mock('http://localhost:8021/wafflejs', { body: waffleWithoutYearly2020 });
        await browser.open(configUrls.report);
        await browser.setViewport({ width: 768 });

        await browser.waitFor('#main-menu .tabs');
        await browser.assert.textContains('#main-menu .tabs', 'Monthly');
        await browser.assert.textContains('#main-menu .tabs', 'Weekly');
        await browser.assert.textContains('#main-menu .tabs', 'Custom Dates');

        await browser.assert.textContains('nav.navbar .navbar-item', 'Help');
        await browser.assert.textContains('nav.navbar .navbar-item', 'Upgrade your plan');
        await browser.assert.textContains('nav.navbar .navbar-item', 'Settings');
        await browser.assert.textContains('nav.navbar .navbar-item', 'Logout');
        await browser.requests.removeMock('http://localhost:8021/wafflejs');
    });

    it('Custom Metrics Paywall', async () => {
        await browser.assert.textContains('#main-menu', 'Report');
        await browser.assert.textContains('#main-menu', 'Custom Metrics');
        await browser.clickText('#main-menu', 'Custom Metrics');
        await browser.assert.textContains('h1', 'Custom Metrics');
        await browser.assert.textContains('.custom-metric-card', 'Upgrade to create your own');
    });

    it('Product pill', async () => {
        await browser.assert.textContains('.product-pill', 'FREE');
    });
});
