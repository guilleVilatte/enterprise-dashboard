/* eslint-disable max-lines */
const assert = require('assert');
const querystring = require('querystring');
const Wendigo = require('wendigo');

const configUrls = require('./config.json').urls;
const testUtils = require('./dummy_server/utils');
const apiEndpoints = require('./dummy_server/api_endpoints');

describe('Filter Navbar', function () {
    this.timeout(10000);
    /**
     * @type {Wendigo.Browser}
     */
    let browser;

    before(async () => {
        browser = await Wendigo.createBrowser();
        await testUtils.mockEndpoints(browser, apiEndpoints.team);
    });

    beforeEach(async () => {
        await browser.open(configUrls.reportCustom);
    });

    after(async () => {
        await browser.close();
    });

    it('Select only date', async () => {
        await browser.click('#filter-wrapper .level');
        await browser.waitFor('#filter-wrapper .calendar');
        await browser.assert.visible('#filter-wrapper .calendar');

        const applyFiltersBtn = await browser.findByText('#filter-wrapper', 'Apply Filters');
        await browser.assert.disabled(applyFiltersBtn[0]);

        await browser.clickText('Yesterday');

        await browser.assert.enabled(applyFiltersBtn[0]);
    });

    it('Try select all / clear', async () => {
        await browser.click('#filter-wrapper .level');

        await browser.clickText('Clear all');
        await browser.assert.not.checked('#filter-wrapper .email-list-wrapper .email-list .field:nth-child(1) input');
        await browser.assert.not.checked('#filter-wrapper .email-list-wrapper .email-list .field:nth-child(2) input');
        await browser.assert.not.checked('#filter-wrapper .email-list-wrapper .email-list .field:nth-child(3) input');

        await browser.assert.textContains('#filter-wrapper #user-filter', 'Please, select at least one user');

        await browser.clickText('Select all');
        await browser.assert.checked('#filter-wrapper .email-list-wrapper .email-list .field:nth-child(1) input');
        await browser.assert.checked('#filter-wrapper .email-list-wrapper .email-list .field:nth-child(2) input');
        await browser.assert.checked('#filter-wrapper .email-list-wrapper .email-list .field:nth-child(3) input');
    });

    it('Select only users w/o date selected', async () => {
        await browser.click('#filter-wrapper .level');
        await browser.waitFor('#filter-wrapper .calendar');
        await browser.assert.visible('#filter-wrapper .calendar');

        const applyFiltersBtn = await browser.findByText('#filter-wrapper', 'Apply Filters');
        await browser.assert.disabled(applyFiltersBtn[0]);

        const teamMembers = await browser.queryAll('#filter-wrapper .email-list-wrapper .email-list .field input');
        await browser.click(teamMembers[0]);

        await browser.assert.disabled(applyFiltersBtn[0]);
    });

    it('Select only users w/ date selected', async () => {
        await browser.click('#filter-wrapper .level');
        await browser.waitFor('#filter-wrapper .calendar');
        await browser.assert.visible('#filter-wrapper .calendar');

        const applyFiltersBtn = await browser.findByText('#filter-wrapper', 'Apply Filters');
        await browser.assert.disabled(applyFiltersBtn[0]);

        await browser.clickText('Yesterday');

        await browser.assert.enabled(applyFiltersBtn[0]);
        await browser.click(applyFiltersBtn[0]);

        await browser.click('#filter-wrapper .level');
        await browser.assert.disabled(applyFiltersBtn[0]);

        const teamMembers = await browser.queryAll('#filter-wrapper .email-list-wrapper .email-list .field input');
        await browser.click(teamMembers[1]);

        await browser.assert.enabled(applyFiltersBtn[0]);
    });

    it('Select only advanced filter w/o date selected', async () => {
        await browser.click('#filter-wrapper .level');
        await browser.waitFor('#filter-wrapper .calendar');
        await browser.assert.visible('#filter-wrapper .calendar');

        const applyFiltersBtn = await browser.findByText('#filter-wrapper', 'Apply Filters');
        await browser.assert.disabled(applyFiltersBtn[0]);

        const addMoreAFBtn = await browser.query('#advanced-filters .notification.is-primary-light');
        await browser.click(addMoreAFBtn);
        await browser.assert.class(addMoreAFBtn, 'cursor-not-allowed');

        await browser.select('#advanced-filters .filter-select select', 'domain');
        await browser.assert.value('#advanced-filters .filter-select select', 'domain');

        await browser.select('#advanced-filters .filter-target select', 'from');
        await browser.assert.value('#advanced-filters .filter-target select', 'from');

        await browser.select('#advanced-filters .filter-exclusion select', '-is');
        await browser.assert.value('#advanced-filters .filter-exclusion select', '-is');

        await browser.type('#advanced-filters .filter-text-value input', 'foo.com');
        await browser.keyPress('Enter');
        await browser.assert.class(addMoreAFBtn, 'cursor-pointer');
        await browser.assert.enabled(applyFiltersBtn[0]);
    });

    it('Select only advanced filter w/ date selected', async () => {
        await browser.click('#filter-wrapper .level');
        await browser.waitFor('#filter-wrapper .calendar');
        await browser.assert.visible('#filter-wrapper .calendar');

        const applyFiltersBtn = await browser.findByText('#filter-wrapper', 'Apply Filters');
        await browser.assert.disabled(applyFiltersBtn[0]);

        await browser.clickText('Yesterday');

        await browser.assert.enabled(applyFiltersBtn[0]);
        await browser.click(applyFiltersBtn[0]);

        await browser.click('#filter-wrapper .level');
        await browser.assert.disabled(applyFiltersBtn[0]);

        const addMoreAFBtn = await browser.query('#advanced-filters .notification.is-primary-light');
        await browser.click(addMoreAFBtn);
        await browser.assert.class(addMoreAFBtn, 'cursor-not-allowed');

        await browser.select('#advanced-filters .filter-select select', 'domain');
        await browser.assert.value('#advanced-filters .filter-select select', 'domain');

        await browser.select('#advanced-filters .filter-target select', 'from');
        await browser.assert.value('#advanced-filters .filter-target select', 'from');

        await browser.select('#advanced-filters .filter-exclusion select', '-is');
        await browser.assert.value('#advanced-filters .filter-exclusion select', '-is');

        await browser.type('#advanced-filters .filter-text-value input', 'foo.com');
        await browser.keyPress('Enter');
        await browser.assert.class(addMoreAFBtn, 'cursor-pointer');

        await browser.assert.enabled(applyFiltersBtn[0]);
    });

    it('Advanced filter Summary', async () => {
        const applyFiltersBtn = await browser.findByText('#filter-wrapper', 'Apply Filters');
        const addMoreAFBtn = await browser.query('#advanced-filters .notification.is-primary-light');
        await browser.click('#filter-wrapper .level');
        await browser.clickText('Yesterday');

        await browser.click(addMoreAFBtn);
        await browser.select('#advanced-filters .column > div > .columns:nth-child(1) .filter-select select', 'domain');
        await browser.select('#advanced-filters .column > div > .columns:nth-child(1) .filter-target select', 'from');
        await browser.select('#advanced-filters .column > div > .columns:nth-child(1) .filter-exclusion select', '-is');
        await browser.type('#advanced-filters .column > div > .columns:nth-child(1) .filter-text-value input', 'foo.com');
        await browser.keyPress('Enter');

        await browser.assert.enabled(applyFiltersBtn[0]);
        await browser.click(applyFiltersBtn);
        await browser.assert.visible(' #filter-wrapper #filter-summary');
        await browser.assert.elements('#filter-summary .tag', 1);
        await browser.assert.textContains('#filter-summary span.mr-4', 'from');
        await browser.assert.textContains('#filter-summary span.mr-4', 'is not');
        await browser.assert.textContains('#filter-summary span.has-text-weight-bold', 'foo.com');
    });

    it('Advanced filter Summary OR', async () => {
        const applyFiltersBtn = await browser.findByText('#filter-wrapper', 'Apply Filters');
        const addMoreAFBtn = await browser.query('#advanced-filters .notification.is-primary-light');
        await browser.click('#filter-wrapper .level');
        await browser.clickText('Yesterday');

        await browser.click(addMoreAFBtn);
        await browser.select('#advanced-filters .column > div > .columns:nth-child(1) .filter-select select', 'domain');
        await browser.select('#advanced-filters .column > div > .columns:nth-child(1) .filter-target select', 'from');
        await browser.select('#advanced-filters .column > div > .columns:nth-child(1) .filter-exclusion select', 'is');
        await browser.type('#advanced-filters .column > div > .columns:nth-child(1) .filter-text-value input', '1.com');
        await browser.keyPress('Enter');

        await browser.click(addMoreAFBtn);
        await browser.select('#advanced-filters .column > div > .columns:nth-child(2) .filter-select select', 'domain');
        await browser.select('#advanced-filters .column > div > .columns:nth-child(2) .filter-target select', 'from');
        await browser.select('#advanced-filters .column > div > .columns:nth-child(2) .filter-exclusion select', 'is');
        await browser.type('#advanced-filters .column > div > .columns:nth-child(2) .filter-text-value input', '2.com');
        await browser.keyPress('Enter');

        await browser.assert.enabled(applyFiltersBtn[0]);
        await browser.click(applyFiltersBtn);
        await browser.assert.visible(' #filter-wrapper #filter-summary');
        await browser.assert.elements('#filter-summary .tag', 1);
        await browser.assert.textContains('#filter-summary span.mr-4', 'from');
        await browser.assert.textContains('#filter-summary span.mr-4', 'is');
        await browser.assert.textContains('#filter-summary span.has-text-weight-bold', ' 1.com  OR  2.com ');
    });

    it('Select multiple filters, wrong AF and fix', async () => {
        await browser.click('#filter-wrapper .level');
        await browser.waitFor('#filter-wrapper .calendar');
        await browser.assert.visible('#filter-wrapper .calendar');

        const applyFiltersBtn = await browser.findByText('#filter-wrapper', 'Apply Filters');
        await browser.assert.disabled(applyFiltersBtn[0]);

        await browser.clickText('Yesterday');
        await browser.assert.enabled(applyFiltersBtn[0]);

        const addMoreAFBtn = await browser.query('#advanced-filters .notification.is-primary-light');
        await browser.click(addMoreAFBtn);
        await browser.assert.class(addMoreAFBtn, 'cursor-not-allowed');
        // await browser.assert.disabled(applyFiltersBtn[0]);

        await browser.select('#advanced-filters .filter-select select', 'domain');
        await browser.assert.value('#advanced-filters .filter-select select', 'domain');

        await browser.select('#advanced-filters .filter-target select', 'from');
        await browser.assert.value('#advanced-filters .filter-target select', 'from');

        await browser.select('#advanced-filters .filter-exclusion select', 'is');
        await browser.assert.value('#advanced-filters .filter-exclusion select', 'is');

        await browser.type('#advanced-filters .filter-text-value input', 'foo.com');
        await browser.keyPress('Enter');
        await browser.assert.class(addMoreAFBtn, 'cursor-pointer');

        await browser.type('#advanced-filters .filter-text-value input', 'bar');
        await browser.keyPress('Enter');
        await browser.assert.class(addMoreAFBtn, 'cursor-not-allowed');

        await browser.assert.class('#advanced-filters .filter .notification', 'is-danger-light');
        await browser.clickText('#advanced-filters', 'bar');
        await browser.type('#advanced-filters .ti-tag-input', '.com');
        await browser.keyPress('Enter');
        await browser.assert.text('#advanced-filters .ti-tags .ti-tag:nth-child(1) span', 'foo.com');
        await browser.assert.text('#advanced-filters .ti-tags .ti-tag:nth-child(2) span', 'bar.com');
        await browser.assert.class(addMoreAFBtn, 'cursor-pointer');

        await browser.assert.enabled(applyFiltersBtn[0]);
    });

    it("AF delete elem 0 doesn't delete elem 1", async () => {
        const addMoreAFBtn = await browser.query('#advanced-filters .notification.is-primary-light');
        await browser.click('#filter-wrapper .level');

        await browser.click(addMoreAFBtn);
        await browser.select('#advanced-filters .column > div > .columns:nth-child(1) .filter-select select', 'domain');
        await browser.select('#advanced-filters .column > div > .columns:nth-child(1) .filter-target select', 'from');
        await browser.select('#advanced-filters .column > div > .columns:nth-child(1) .filter-exclusion select', 'false');
        await browser.type('#advanced-filters .column > div > .columns:nth-child(1) .filter-text-value input', '1.com');
        await browser.keyPress('Enter');

        await browser.click(addMoreAFBtn);
        await browser.select('#advanced-filters .column > div > .columns:nth-child(2) .filter-select select', 'domain');
        await browser.select('#advanced-filters .column > div > .columns:nth-child(2) .filter-target select', 'from');
        await browser.select('#advanced-filters .column > div > .columns:nth-child(2) .filter-exclusion select', 'false');
        await browser.type('#advanced-filters .column > div > .columns:nth-child(2) .filter-text-value input', '2.com');
        await browser.keyPress('Enter');

        await browser.click(addMoreAFBtn);
        await browser.select('#advanced-filters .column > div > .columns:nth-child(3) .filter-select select', 'domain');
        await browser.select('#advanced-filters .column > div > .columns:nth-child(3) .filter-target select', 'from');
        await browser.select('#advanced-filters .column > div > .columns:nth-child(3) .filter-exclusion select', 'false');
        await browser.type('#advanced-filters .column > div > .columns:nth-child(3) .filter-text-value input', '3.com');
        await browser.keyPress('Enter');

        await browser.click('#advanced-filters .column > div > .columns:nth-child(2) .remove-btn');
        await browser.assert.elements('#advanced-filters .filter-select', 2);
        await browser.assert.text('#advanced-filters .column > div > .columns:nth-child(1) .filter-text-value .ti-content span', '1.com');
        await browser.assert.text('#advanced-filters .column > div > .columns:nth-child(2) .filter-text-value .ti-content span', '3.com');
    });

    it('AF all combinations url generated', async () => {
        const applyFiltersBtn = await browser.findByText('#filter-wrapper', 'Apply Filters');
        const addMoreAFBtn = await browser.query('#advanced-filters .notification.is-primary-light');
        await browser.click('#filter-wrapper .level');
        await browser.clickText('Yesterday');

        await browser.click(addMoreAFBtn);
        await browser.select('#advanced-filters .column > div > .columns:nth-child(1) .filter-select select', 'domain');
        await browser.select('#advanced-filters .column > div > .columns:nth-child(1) .filter-target select', 'from');
        await browser.select('#advanced-filters .column > div > .columns:nth-child(1) .filter-exclusion select', '-is');
        await browser.type('#advanced-filters .column > div > .columns:nth-child(1) .filter-text-value input', '1.com');
        await browser.keyPress('Enter');

        await browser.click(addMoreAFBtn);
        await browser.select('#advanced-filters .column > div > .columns:nth-child(2) .filter-select select', 'domain');
        await browser.select('#advanced-filters .column > div > .columns:nth-child(2) .filter-target select', 'recipients');
        await browser.select('#advanced-filters .column > div > .columns:nth-child(2) .filter-exclusion select', '-is');
        await browser.type('#advanced-filters .column > div > .columns:nth-child(2) .filter-text-value input', '2.com');
        await browser.keyPress('Enter');

        await browser.click(addMoreAFBtn);
        await browser.select('#advanced-filters .column > div > .columns:nth-child(3) .filter-select select', 'address');
        await browser.select('#advanced-filters .column > div > .columns:nth-child(3) .filter-target select', 'from');
        await browser.select('#advanced-filters .column > div > .columns:nth-child(3) .filter-exclusion select', '-is');
        await browser.type('#advanced-filters .column > div > .columns:nth-child(3) .filter-text-value input', '3@4.com');
        await browser.keyPress('Enter');

        await browser.click(applyFiltersBtn);
        const qs = querystring.parse(await browser.url());
        assert.strictEqual(qs['-is_domain_from'], '1.com');
        assert.strictEqual(qs['-is_domain_recipients'], '2.com');
        assert.strictEqual(qs['-is_address_from'], '3@4.com');
    });

    it('AF same options get merged', async () => {
        const applyFiltersBtn = await browser.findByText('#filter-wrapper', 'Apply Filters');
        const addMoreAFBtn = await browser.query('#advanced-filters .notification.is-primary-light');
        await browser.click('#filter-wrapper .level');
        await browser.clickText('Yesterday');

        await browser.click(addMoreAFBtn);
        await browser.select('#advanced-filters .column > div > .columns:nth-child(1) .filter-select select', 'domain');
        await browser.select('#advanced-filters .column > div > .columns:nth-child(1) .filter-target select', 'from');
        await browser.select('#advanced-filters .column > div > .columns:nth-child(1) .filter-exclusion select', '-is');
        await browser.type('#advanced-filters .column > div > .columns:nth-child(1) .filter-text-value input', '1.com');
        await browser.keyPress('Enter');

        await browser.click(addMoreAFBtn);
        await browser.select('#advanced-filters .column > div > .columns:nth-child(2) .filter-select select', 'domain');
        await browser.select('#advanced-filters .column > div > .columns:nth-child(2) .filter-target select', 'from');
        await browser.select('#advanced-filters .column > div > .columns:nth-child(2) .filter-exclusion select', '-is');
        await browser.type('#advanced-filters .column > div > .columns:nth-child(2) .filter-text-value input', '2.com');
        await browser.keyPress('Enter');

        await browser.click(addMoreAFBtn);
        await browser.select('#advanced-filters .column > div > .columns:nth-child(3) .filter-select select', 'domain');
        await browser.select('#advanced-filters .column > div > .columns:nth-child(3) .filter-target select', 'from');
        await browser.select('#advanced-filters .column > div > .columns:nth-child(3) .filter-exclusion select', '-is');
        await browser.type('#advanced-filters .column > div > .columns:nth-child(3) .filter-text-value input', '3.com');
        await browser.keyPress('Enter');

        await browser.click(applyFiltersBtn);
        const qs = querystring.parse(await browser.url());
        assert.strictEqual(Object.keys(qs).length, 4);
        await browser.wait(10); // If this is removed, an exception is shown in the console but the test passes anyway
        await browser.refresh();
        await browser.waitFor('#filter-wrapper .level');
        await browser.click('#filter-wrapper .level');
        await browser.assert.elements('#advanced-filters .filter-select', 1);
        await browser.assert.elements('#advanced-filters .filter-text-value .ti-content', 3);
    });
});

/* eslint-enable max-lines */
