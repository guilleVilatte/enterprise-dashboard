const Wendigo = require('wendigo');
const apiEndpoints = require('./dummy_server/api_endpoints');

const configUrls = require('./config.json').urls;
const testUtils = require('./dummy_server/utils');

describe('CSV async exports', function () {
    this.timeout(15000);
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

    describe('Basic Export CSV', () => {
        it('Export Report', async () => {
            await browser.assert.element('.export-btn');
            await browser.click('.export-btn');
            await browser.assert.text('.box .title', 'Would you like to export your data?');
        });

        it('Export Top Interactions', async () => {
            await browser.assert.text('.box .button', 'CSV Export');
            const exportButtons = await browser.findByTextContaining('CSV Export');
            await browser.click(exportButtons[1]);
            await browser.assert.text('.box .title', 'Would you like to export your data?');
        });
    });

    describe(' Premium Export CSV', () => {
        before(async () => {
            await testUtils.mockEndpoints(browser, apiEndpoints.premium);
        });

        it('Premium not cached Export Report', async () => {
            const reportCsvExportMock = await browser.requests.mock('http://localhost:8021/bqi/csv_export', {
                body: { result: 'ok', cached: false },
                status: 200
            });
            await browser.assert.element('.export-btn');
            await browser.click('.export-btn');
            await browser.assert.element('.export-btn', '.is-loading');
            await reportCsvExportMock.waitUntilCalled();
            await browser.assert.textContains('.notification', 'Great! We are ');
        });

        it('Premium cached Export Report', async () => {
            const reportCsvExportMock = await browser.requests.mock('http://localhost:8021/bqi/csv_export', {
                body: { result: 'ok', cached: true },
                status: 200
            });
            await browser.assert.element('.export-btn');
            await browser.click('.export-btn');
            await browser.assert.element('.export-btn', '.is-loading');
            await reportCsvExportMock.waitUntilCalled();
            await browser.assert.textContains('.notification', ' Hey! It seems');
        });

        it('Premium not cached Top Interactions', async () => {
            const reportCsvExportMock = await browser.requests.mock('http://localhost:8021/bqi/top_interactions_export', {
                body: { result: 'ok', cached: false },
                status: 200
            });
            const exportButtons = await browser.findByTextContaining('CSV Export');
            await browser.click(exportButtons[1]);
            await browser.assert.element('.export-btn', '.is-loading');
            await reportCsvExportMock.waitUntilCalled();
            await browser.wait('.notification', 2000);
            await browser.assert.textContains('.notification', 'Great! We are ');
        });

        it('Premium cached Top Interactions', async () => {
            const reportCsvExportMock = await browser.requests.mock('http://localhost:8021/bqi/top_interactions_export', {
                body: { result: 'ok', cached: true },
                status: 200
            });
            const exportButtons = await browser.findByTextContaining('CSV Export');
            await browser.click(exportButtons[1]);
            await browser.assert.element('.export-btn', '.is-loading');
            await reportCsvExportMock.waitUntilCalled();
            await browser.wait('.notification', 2000);
            await browser.assert.textContains('.notification', ' Hey! It seems');
        });
    });
});
