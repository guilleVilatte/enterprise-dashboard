/* eslint-disable-line max-lines */
const Wendigo = require('wendigo');

const apiEndpoints = require('./dummy_server/api_endpoints');
const configUrls = require('./config.json').urls;
const testUtils = require('./dummy_server/utils');

describe('Alerting', function () {
    this.timeout(10000);
    this.retries(3);
    /**
     * @type {Wendigo.Browser}
     */
    let browser;

    async function mockEmptyCustomMetrics() {
        const customMetrics = apiEndpoints.getEndpoint('premium', '/api/alerting/custom-metrics/');
        customMetrics.results = [];
        await browser.requests.mock('http://localhost:8021/api/alerting/custom-metrics/', {
            body: customMetrics,
            method: 'GET',
            status: 200
        });
    }

    before(async () => {
        browser = await Wendigo.createBrowser();
    });

    beforeEach(async () => {
        await testUtils.mockEndpoints(browser, apiEndpoints.premium);
        await testUtils.mockEndpoints(browser, apiEndpoints.team);
    });

    afterEach(async () => {
        await browser.requests.clearMocks();
    });

    after(async () => {
        await browser.close();
    });

    describe('Wizard', () => {
        beforeEach(async () => {
            await mockEmptyCustomMetrics();
            await browser.open(configUrls.customMetrics);
        });

        it.skip('Click custom metric menu item', async () => {
            await browser.open(configUrls.report);
            await browser.waitForText('Introducing your Custom Metrics');
            await browser.clickTextContaining('Take me to Custom Metrics');
            await browser.assert.url(`${configUrls.customMetrics}?step=metricSelector`);
        });

        it('Shows initial modal if has no custom metrics', async () => {
            await browser.assert.not.textContains('#main-menu', 'Introducing your Custom Metrics');
            await browser.assert.exists('.modal.is-active > .modal-content button');
            await browser.assert.textContains('.modal.is-active > .modal-content button', 'Create Custom Metric');
            await browser.click('.modal.is-active > .modal-content button');
            await browser.waitUntilNotVisible('.modal.is-active', 3000);
        });

        it("Doesn't shows initial modal if has custom metrics", async () => {
            const customMetrics = apiEndpoints.getEndpoint('premium', '/api/alerting/custom-metrics/');
            await browser.requests.mock('http://localhost:8021/api/alerting/custom-metrics/', {
                body: customMetrics,
                method: 'GET',
                status: 200
            });
            await browser.open(configUrls.customMetrics);
            await browser.assert.not.visible('.modal.is-active');
        });

        const containerSelector = "#alerting div:not([class*='text-gray-500']).shadow";

        async function dismissModal() {
            await browser.click('.modal.is-active > .modal-content button');
            await browser.waitUntilNotVisible('.modal.is-active', 3000);
        }

        async function chooseBaseMetric() {
            await browser.waitForText('What part of your email activity do you want to track?');
            await browser.assert.not.textContains(containerSelector, 'Confirm');
            const help = await browser.queryAll('#metric-option');
            await browser.click(help[0]);
            await browser.assert.textContains(containerSelector, 'Confirm');
            await browser.click(`${containerSelector} button`);
        }

        async function chooseName() {
            await browser.waitForText('What do you want to call your Custom metric?');
            await browser.assert.textContains(containerSelector, 'Name Your Custom Metric');
            await browser.assert.disabled(`${containerSelector} button.is-primary`);
            await browser.type(`${containerSelector} input`, 'My Custom Metric');
            await browser.assert.not.disabled(`${containerSelector} button.is-primary`);
            await browser.click(`${containerSelector} button.is-primary`);
        }

        async function chooseTeamMembers() {
            await browser.waitForText('Who do you want to include in your Custom Metric?');
            await browser.assert.textContains(containerSelector, 'My Custom Metric mailboxes');
            await browser.assert.disabled(`${containerSelector} button.is-primary`);
            await browser.click(`${containerSelector} .custom-checkbox`, 0);
            await browser.assert.not.disabled(`${containerSelector} button.is-primary`);
            await browser.click(`${containerSelector} button.is-primary`);
        }

        async function chooseAdvancedFilters() {
            await browser.waitForText('Which Advanced Filters do you want to apply to your Custom Metric?');
            await browser.assert.textContains(containerSelector, 'My Custom Metric Filters');
            await browser.assert.disabled(`${containerSelector} button.is-primary`);
            await browser.assert.elements(`${containerSelector} div.filter`, 1);
            await browser.waitAndClick(`${containerSelector} a.button`);
            await browser.assert.elements(`${containerSelector} div.filter`, 2);
            await browser.assert.elements(`${containerSelector} div.filter .field-body > .field`, 2);
            await browser.select(`${containerSelector} div.filter .field-body .field:nth-child(1) select`, 'domain');
            await browser.assert.value(`${containerSelector} div.filter .field-body .field:nth-child(1) select`, 'domain');
            await browser.assert.elements(`${containerSelector} div.filter .field-body > .field`, 3);
            await browser.select(`${containerSelector} div.filter .field-body .field:nth-child(2) select`, 'from');
            await browser.assert.value(`${containerSelector} div.filter .field-body .field:nth-child(2) select`, 'from');
            await browser.assert.elements(`${containerSelector} div.filter .field-body > .field`, 4);
            await browser.select(`${containerSelector} div.filter .field-body .field:nth-child(3) select`, 'is');
            await browser.assert.value(`${containerSelector} div.filter .field-body .field:nth-child(3) select`, 'is');
            await browser.assert.elements(`${containerSelector} div.filter .field-body > .field`, 5);
            await browser.assert.disabled(`${containerSelector} button.is-primary`);
            await browser.type(`${containerSelector} div.filter .field-body > .field input`, 'example.com');
            await browser.keyPress('Enter');
            await browser.assert.not.disabled(`${containerSelector} button.is-primary`);
            await browser.click(`${containerSelector} button.is-primary`);
        }

        it('All custom mertic options appear', async () => {
            await dismissModal();
            await browser.assert.elements('#metric-option', 3);
        });

        it('Chooses base metric', async () => {
            await dismissModal();
            await chooseBaseMetric();
        });

        it('Chooses name', async () => {
            await dismissModal();
            await chooseBaseMetric();
            await chooseName();
        });

        it('Chooses team members', async () => {
            await dismissModal();
            await chooseBaseMetric();
            await chooseName();
            await chooseTeamMembers();
        });

        it("Team member selector doesn't happen", async () => {
            await browser.requests.clearMocks();
            await testUtils.mockEndpoints(browser, apiEndpoints.premium);
            await mockEmptyCustomMetrics();
            await browser.open(configUrls.customMetrics);

            await dismissModal();
            await chooseBaseMetric();
            await chooseName();
            await browser.waitForText('Which Advanced Filters do you want to apply to your Custom Metric?');
        });

        it('Chooses advanced filters', async () => {
            await dismissModal();
            await chooseBaseMetric();
            await chooseName();
            await chooseTeamMembers();
            await chooseAdvancedFilters();
        });
    });

    describe('Custom Metric', () => {
        beforeEach(async () => {
            await browser.requests.clearMocks();
            await testUtils.mockEndpoints(browser, apiEndpoints.premium);
            await browser.open(configUrls.customMetrics);
        });

        it('List is shown correctly', async () => {
            await browser.assert.elements('.lab-menu .metric-option', 5);
            await browser.assert.textContains('.lab-menu .metric-option:nth-child(2)', 'My Custom 2');
            await browser.assert.textContains('.lab-menu .metric-option:nth-child(2)', 'My Custom 2 Received Emails ');
            await browser.assert.not.disabled('.lab-menu .metric-option:last-child > button.is-primary');
        });

        it('Can access each metric', async () => {
            await browser.assert.textContains('.metric-option', 'My Custom 1');
            await browser.clickTextContaining('My Custom 1');
            await browser.assert.url(`${configUrls.customMetrics}/my_custom_1`);
            await browser.back();
            await browser.assert.textContains('.lab-menu .metric-option:nth-child(2)', 'My Custom 2');
            await browser.clickTextContaining('My Custom 2');
            await browser.assert.url(`${configUrls.customMetrics}/my_custom_2`);
        });

        it('Custom metric shows correctly (except notifications)', async () => {
            await browser.open(`${configUrls.customMetrics}/my-custom-1`);
            await browser.clickTextContaining('My Custom 1');
            await browser.assert.exists('#filter-wrapper');

            await browser.click('#open-dropdown');
            await browser.waitFor('#drop-down');
            await browser.assert.elements('#option', 6);

            await browser.waitFor('.apexcharts-canvas', 2000);

            await browser.assert.elements('.chip-container > .chip', 6);
            await browser.assert.elements('.chip-container > .chip:last-child > span', 2);

            await browser.assert.elements('.insight', 1);
        });

        it('Saves new notification after having no notifications', async () => {
            await browser.open(`${configUrls.customMetrics}/my_custom_2`);
            await browser.assert.visible('#alerting-notifications');
            await browser.assert.textContains('#alerting-notifications', 'Create a Notification');
            await browser.clickTextContaining('#alerting-notifications', 'Create a Notification');

            await browser.assert.textContains('#alerting-notifications', 'Back');

            await browser.assert.visible('#create-notification');
            await browser.assert.visible('#create-notification > #notification-name > div.rounded:nth-child(2) input');
            await browser.assert.disabled('#create-notification > #notification-name> div.rounded:nth-child(2) button');
            await browser.type('#create-notification > #notification-name > div.rounded:nth-child(2) input', 'Alert Name');
            await browser.assert.not.disabled('#create-notification > #notification-name > div.rounded:nth-child(2) button');
            await browser.click('#create-notification > #notification-name > div.rounded:nth-child(2) button');
            await browser.assert.textContains('#create-notification > #notification-name > div.rounded:nth-child(2)', 'Alert Name');

            await browser.assert.visible('#create-notification > #notification-rule > div.rounded:nth-child(2) select[name=trigger]');
            await browser.assert.visible('#create-notification > #notification-rule  > div.rounded:nth-child(2) input[name=triggerValue]');
            await browser.assert.visible('#create-notification > #notification-rule > div.rounded:nth-child(2) select[name=window]');
            await browser.assert.disabled('#create-notification > #notification-rule  > div.rounded:nth-child(2) button');
            await browser.select('#create-notification > #notification-rule  > div.rounded:nth-child(2) select[name=trigger]', 'gt');
            await browser.type('#create-notification > #notification-rule  > div.rounded:nth-child(2) input[name=triggerValue]', '3');
            await browser.select('#create-notification > #notification-rule  > div.rounded:nth-child(2) select[name=window]', '86400');
            await browser.assert.not.disabled('#create-notification > #notification-rule  > div.rounded:nth-child(2) button');
            await browser.click('#create-notification > #notification-rule  > div.rounded:nth-child(2) button');
            const newMetricMock = await browser.requests.mock('http://localhost:8021/api/alerting/alerts/', {
                body: {
                    'count': 3,
                    'next': null,
                    'previous': null,
                    'results': [
                        {
                            'id': 'ee5044e8-bb0e-4070-8b3b-4136ab94108f',
                            'custom_metric': '4d687f7a-2f8a-49ae-8b89-d65ee33e8f10',
                            'name': 'Alert Name',
                            'value': 200,
                            'trigger_operator': 'gt',
                            'window_in_seconds': 86400,
                            'is_active': true
                        }
                    ]
                },
                method: 'GET',
                status: 200
            });
            await browser.assert.textContains('#notification-rule ', 'Received Emails is above 3 per day');
            await browser.assert.visible('#notification_email_action > div > div > textarea');
            await browser.assert.visible('#notification_email_action > div > div > textarea');
            await browser.assert.visible('#notification_email_action > div > div > textarea');
            await browser.assert.disabled('#notification_email_action > div > div > div > button');
            await browser.type('#notification_email_action >  div > div > textarea', 'hey@emailmeter.com');
            await browser.type('#notification_email_action >  div > div > div> textarea', 'This is a message');
            await browser.assert.not.disabled('#notification_email_action > div > div > div > button');
            await browser.click('#notification_email_action > div > div > div > button');
            await browser.assert.visible('button ', 'Save');
            await browser.clickText('Save');
            await newMetricMock.waitUntilCalled(1000);
            await browser.assert.elements('#alerting-notifications div.border', 1);
            await browser.assert.textContains('#alerting-notifications div.border > p', 'Alert Name');
        });

        it('Shows existing notifications', async () => {
            await browser.open(`${configUrls.customMetrics}/my_custom_1`);
            await browser.assert.elements('#alerting-notifications div.border', 2);
            await browser.open(`${configUrls.customMetrics}/my_custom_2`);
            await browser.assert.elements('#alerting-notifications div.border', 0);
        });

        it('Edit existing notification', async () => {
            await browser.open(`${configUrls.customMetrics}/my_custom_1`);
            await browser.assert.elements('#alerting-notifications div.border', 2);
            await browser.clickText('alert2');
            await browser.assert.visible('#create-notification');
            await browser.type('#create-notification > #notification-name > div > div > input', '-1');
            await browser.click('#create-notification > #notification-name > div > div > div >  button');
            await browser.assert.textContains('#alerting-notifications', 'Alert2-1');
        });

        it('Open notification Menu', async () => {
            await browser.open(`${configUrls.customMetrics}/my_custom_1`);
            await browser.assert.elements('#alerting-notifications div.border', 2);
            await browser.click('.em-icon.chevron-down');
            await browser.assert.visible('#notification_menu');
        });
    });
});
