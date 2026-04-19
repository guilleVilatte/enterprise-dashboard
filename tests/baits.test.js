const Wendigo = require('wendigo');

const configUrls = require('./config.json').urls;

describe('Enterprise Baits', function () {
    this.timeout(10000);
    /**
     * @type {Wendigo.Browser}
     */
    let browser;

    before(async () => {
        browser = await Wendigo.createBrowser();
        await browser.open(configUrls.report);
    });

    after(async () => {
        await browser.close();
    });

    it('Top bar bait', async () => {
        await browser.assert.element('.top-notification');
        await browser.click('.top-notification a.button');
    });

    it('Delegated-inboxes bait', async () => {
        await browser.assert.element('#main-menu .delegated-accounts');
        await browser.click('#main-menu .delegated-accounts');
        await browser.assert.element('.modal-content');
        await browser.clickText('.modal-content', 'Request a demo');
    });
});
