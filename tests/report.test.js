/* eslint-disable max-nested-callbacks,max-lines */
const assert = require('assert');
const dayjs = require('dayjs');
const utc = require('dayjs/plugin/utc');
const qs = require('querystring');
const Wendigo = require('wendigo');

const apiEndpoints = require('./dummy_server/api_endpoints');
const configUrls = require('./config.json').urls;
const testUtils = require('./dummy_server/utils');

dayjs.extend(utc);

describe('Report', function() {
    this.timeout(15000);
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

    describe('Metrics', () => {
        before(async () => {
            await browser.open(configUrls.report);
        });

        it('Report Title', async () => {
            await browser.assert.text('#report .column h2.title', 'my monthly report');
            const month = dayjs()
                .utc()
                .subtract(1, 'month')
                .format('MMMM YYYY');
            await browser.assert.textContains('#filter-wrapper .tag', month);
        });

        it('Report metric requests', async () => {
            const reportMetricRequests = await browser.requests.filter.url(/bqi/).requests;
            assert.strictEqual(reportMetricRequests.length, 23); // report loads 22 metrics + suggestions
        });

        it('Report Url', async () => {
            const startDate = dayjs()
                .utc()
                .subtract(1, 'month')
                .startOf('month')
                .unix();
            const endDate = dayjs()
                .utc()
                .subtract(1, 'month')
                .endOf('month')
                .unix();

            const urlQs = qs.stringify({
                'timestamp_from': startDate,
                'timestamp_to': endDate
            });
            await browser.waitForUrl(`${configUrls.reportMonthly}?${urlQs}`);
            await browser.assert.url(`${configUrls.reportMonthly}?${urlQs}`);
        });

        it('Report Summary', async () => {
            await browser.wait(1000);
            await browser.assert.textContains('#report .box .level-item:nth-child(1)', 'Messages Sent');
            await browser.assert.textContains('#report .box .level-item:nth-child(1)', '59');
            await browser.assert.textContains('#report .box .level-item:nth-child(2)', 'Recipients');
            await browser.assert.textContains('#report .box .level-item:nth-child(2)', '3');
            await browser.assert.textContains('#report .box .level-item:nth-child(3)', 'Avg Response Time');
            await browser.assert.textContains('#report .box .level-item:nth-child(3)', '26 Minutes 37 Seconds');
            await browser.assert.textContains('#report .box .level-item:nth-child(4)', 'Messages Received');
            await browser.assert.textContains('#report .box .level-item:nth-child(4)', '35');
            await browser.assert.textContains('#report .box .level-item:nth-child(5)', 'Senders');
            await browser.assert.textContains('#report .box .level-item:nth-child(5)', '3');
        });

        it('Metric tooltip', async () => {
            await browser.click('#report > .tile > .tile:nth-child(2) .level > .level-item:nth-child(5) .tooltip-metric');
            await browser.waitFor('#report .overlay');
            await browser.assert.textContains('#report .tooltip-metric .tooltip-container', 'Senders');
            await browser.assert.textContains('#report .tooltip-metric .tooltip-container', 'Total number of different email addresses that sent you an email during the selected period.');
            await browser.assert.href('#report .tooltip-metric .tooltip-container a', 'https://help.emailmeter.com/en/article/senders-sy9ve6/');
            await browser.click('#report .tooltip-metric .close-tooltip', 0);
            await browser.waitUntilNotVisible('#report .overlay');
        });

        it('Slow metric message', async () => {
            const isolatedBrowser = await Wendigo.createBrowser();
            const mockUrl = 'http://localhost:8021/bqi/reply_times';
            const message = ' Our robots are working to get the numbers ';
            const mockedReq = await isolatedBrowser.requests.mock(mockUrl, {
                body: [{ 'min_reply_time': null, 'max_reply_time': null, 'avg_reply_time': null, 'avg_first_reply': null, 'total_replied_emails': 0 }],
                status: 200,
                delay: 10000
            });
            await isolatedBrowser.open(configUrls.report);
            await mockedReq.waitUntilCalled();
            const elementsBefore = await isolatedBrowser.findByTextContaining(message);
            assert.strictEqual(elementsBefore.length, 0);
            await isolatedBrowser.waitForText(message, 10000);
            await isolatedBrowser.requests.clearMocks();
            await isolatedBrowser.close();
        });

        it('Quickest Response Time & Average First Response Time', async () => {
            await browser.assert.textContains('#report #quickest-response', "You didn't have any responses for this period");
            await browser.assert.textContains('#report #first-response', '34 Minutes 44 Seconds');
        });

        it('Emails Replied Values', async () => {
            await browser.assert.textContains('#report #emails-replied', 'Replied 13');
            await browser.assert.textContains('#report #emails-replied', 'Replied 17');
            await browser.assert.textContains('#report #emails-replied', 'Not replied 46');
            await browser.assert.textContains('#report #emails-replied', 'Not replied 18');
        });

        it('New Threads', async () => {
            await browser.assert.textContains('#report #new-threads', 'Threads you started 4');
            await browser.assert.textContains('#report #new-threads', 'To existing threads 45');
        });

        it('Direct Messages', async () => {
            await browser.assert.textContains('#report #direct-messages', 'Direct Messages 178');
            await browser.assert.textContains('#report #direct-messages', 'CC 23');
            await browser.assert.textContains('#report #direct-messages', 'Others 4');
        });

        it('Top Interactions', async () => {
            const tableElements = await browser.queryAll('#report .box table tbody tr');
            assert.strictEqual(tableElements.length, 3);
            await browser.assert.text(tableElements[0], 'roewq@rks.com  22  10  12 - -');
            await browser.assert.text(tableElements[1], 'alewq@rks.com  10  5  5 9 AM 2d 8h');
            await browser.assert.text(tableElements[2], 'judsa@et.es  4  1  3 6 PM 15h 32m');
        });

        it('Top Interactions By Domain', async () => {
            const buttons = await browser.queryAll('.top-interactions-selector.buttons > button');
            assert.strictEqual(buttons.length, 2);
            await browser.assert.textContains(buttons[0], 'Address');
            await browser.assert.textContains(buttons[1], 'Domain');

            await browser.assert.class(buttons[0], 'is-secondary');
            await browser.assert.class(buttons[1], 'is-secondary-lighter');

            await browser.click(buttons[1]);

            await browser.assert.class(buttons[0], 'is-secondary-lighter');
            await browser.assert.class(buttons[1], 'is-secondary');

            await browser.wait(4000);

            const tableElements = await browser.queryAll('#report .box table tbody tr');
            assert.strictEqual(tableElements.length, 2);

            // Best contact time is rendered but not displayed
            await browser.assert.text(tableElements[0], 'rks.com  32  20  12 3 PM 59m 45s');
            await browser.assert.text(tableElements[1], 'et.es  4  1  3 6 PM 15h 32m');
        });

        it('Sent Emails Heatmap', async () => {
            await browser.assert.textContains('#report #sent-heatmap .text-insight', 'Your productivity peak happens around 12 PM on Mondays.');
        });

        it('Received Emails Heatmap', async () => {
            await browser.assert.textContains('#report #received-heatmap .text-insight', 'You usually receive more emails on Wednesdays, at 4 PM.');
        });
    });

    describe('Report Switcher', () => {
        const currDate = new Date(Date.UTC(2018, 11, 27));

        before(async () => {
            await browser.requests.mock('http://localhost:8021/bqi/dataset_last_modified', {
                body: currDate.valueOf() / 1000,
                status: 200
            });
        });

        after(async () => {
            await browser.clearDateMock();
        });

        it('Change to unkown report kind', async () => {
            await browser.open('http://localhost:8021/report/foo');
            await browser.assert.url(new RegExp(configUrls.report));
        });

        describe('Monthly', () => {
            beforeEach(async () => {
                await browser.open(configUrls.report);
                await browser.mockDate(currDate, {
                    freeze: true
                });
            });

            // SKIP_RESON: needs wendigo to mock before page open
            it.skip('Change Month', async () => {
                await browser.click('#filter-wrapper .level');
                await browser.waitFor('#filter-wrapper .monthly-calendar');
                await browser.assert.visible('#filter-wrapper .monthly-calendar');

                const applyFiltersBtn = await browser.findByText('#filter-wrapper', 'Apply Filters');
                await browser.assert.disabled(applyFiltersBtn[0]);

                await browser.assert.textContains('#filter-wrapper', 'Select any month between Jul, 2018 and Nov, 2018.');

                const firstMonth = dayjs.utc('15 Sept 2018', 'D MMM YYYY');
                const startOfMonth = firstMonth.clone().startOf('month');
                const endOfMonth = firstMonth.clone().endOf('month');

                await browser.clickText('#filter-wrapper .monthly-calendar', firstMonth.format('MMM'));

                await browser.assert.enabled(applyFiltersBtn[0]);
                await browser.clickText('#filter-wrapper', 'Apply Filters');
                // asssert some api requests where made
                // TODO: assert navbar is always available, then metrics loaded
                await browser.waitFor('#filter-wrapper');

                const urlQs = qs.stringify({
                    'timestamp_from': startOfMonth.unix(),
                    'timestamp_to': endOfMonth.unix()
                });
                await browser.waitForUrl(`${configUrls.reportMonthly}?${urlQs}`);
                await browser.assert.url(`${configUrls.reportMonthly}?${urlQs}`);
            });

            it('Last month button', async () => {
                await browser.click('#filter-wrapper .level');
                await browser.waitFor('#filter-wrapper .monthly-calendar');
                await browser.assert.visible('#filter-wrapper .monthly-calendar');

                const applyFiltersBtn = await browser.findByText('#filter-wrapper', 'Apply Filters');
                await browser.assert.disabled(applyFiltersBtn[0]);

                const lastMonth = await browser.text('#filter-wrapper .monthly-calendar .month:not(.disabled).selected');
                const selectableMonthsText = await browser.text('#filter-wrapper .monthly-calendar .month:not(.disabled)');

                await browser.clickText(selectableMonthsText[0]);
                const selectedMonth = await browser.text('#filter-wrapper .monthly-calendar .month:not(.disabled).selected');
                assert.strictEqual(selectableMonthsText[0], selectedMonth[0]);

                await browser.clickText('#filter-wrapper', 'Last month');
                await browser.assert.class('#filter-wrapper #date-filter .buttons .button', 'is-primary');

                await browser.assert.text('#filter-wrapper .month:not(.disabled).selected', lastMonth[0]);

                await browser.assert.enabled(applyFiltersBtn[0]);
            });
        });

        describe('Weekly', () => {
            beforeEach(async () => {
                await browser.open(configUrls.reportWeekly);
                await browser.mockDate(currDate, {
                    freeze: true
                });
            });

            // SKIP_RESON: needs wendigo to mock before page open
            it.skip('Weekly Past Week Default', async () => {
                await browser.assert.textContains('#report .title', 'my weekly report');
                await browser.assert.textContains('#filter-wrapper .tag', 'Dec 16, 2018 to Dec 22, 2018');

                await browser.click('#filter-wrapper .level');
                await browser.waitFor('#filter-wrapper .calendar');
                await browser.assert.textContains('#filter-wrapper #date-filter div.columns > .column:nth-child(1)', 'Select any week between Jul 1, 2018 and Dec 22, 2018.');
            });

            it.skip('Select Past Week w/ button', async () => {
                await browser.click('#filter-wrapper .level');
                await browser.waitFor('#filter-wrapper .calendar');
                await browser.assert.visible('#filter-wrapper .calendar');

                const applyFiltersBtn = await browser.findByText('#filter-wrapper', 'Apply Filters');
                await browser.assert.disabled(applyFiltersBtn[0]);

                const selectableDates = await browser.text('#filter-wrapper .day:not(.disabled):not(.highlighted):not(.blank)');
                await browser.clickText(selectableDates[0]);

                await browser.clickText('#filter-wrapper', 'Apply Filters');
                // TODO: assert navbar is always available, then metrics loaded
                await browser.waitFor('#filter-wrapper');
                await browser.click('#filter-wrapper .level');
                await browser.waitFor('#filter-wrapper .calendar');
                await browser.assert.visible('#filter-wrapper .calendar');

                let activeFilterBtns = await browser.findByText('#filter-wrapper', 'Past Week');
                await browser.assert.not.class(activeFilterBtns[0], 'is-primary');

                await browser.clickText('#filter-wrapper', 'Past Week');
                activeFilterBtns = await browser.findByText('#filter-wrapper', 'Past Week');
                await browser.assert.class(activeFilterBtns[0], 'is-primary');
                assert.strictEqual(activeFilterBtns.length, 1);

                const pastWeek = dayjs.utc(currDate).subtract(1, 'week');
                const rangeStart = await browser.text('#filter-wrapper .day:not(.disabled).highlight-start');
                assert.strictEqual(pastWeek.startOf('week').format('D'), rangeStart[0]);
                const rangeEnd = await browser.text('#filter-wrapper .day:not(.disabled).highlight-end');
                assert.strictEqual(pastWeek.endOf('week').format('D'), rangeEnd[0]);

                await browser.assert.enabled(applyFiltersBtn[0]);
                await browser.clickText('#filter-wrapper', 'Apply Filters');

                // TODO: assert navbar is always available, then metrics loaded
                await browser.waitFor('#filter-wrapper');

                const urlQs = qs.stringify({
                    'timestamp_from': pastWeek.startOf('week').unix(),
                    'timestamp_to': pastWeek.endOf('week').unix()
                });
                await browser.waitForUrl(`${configUrls.reportWeekly}?${urlQs}`);
                await browser.assert.url(`${configUrls.reportWeekly}?${urlQs}`);
            });

            // SKIP_RESON: needs wendigo to mock before page open
            it.skip('Select Some Week w/ calendar click', async () => {
                await browser.click('#filter-wrapper .level');
                await browser.waitFor('#filter-wrapper .calendar');
                await browser.assert.visible('#filter-wrapper .calendar');

                const applyFiltersBtn = await browser.findByText('#filter-wrapper', 'Apply Filters');
                await browser.assert.disabled(applyFiltersBtn[0]);

                const selectableDates = await browser.text('#filter-wrapper .day:not(.disabled):not(.highlighted):not(.blank)');
                await browser.clickText(selectableDates[1]); // Same month week

                await browser.clickText('#filter-wrapper', 'Apply Filters');
                // TODO: assert navbar is always available, then metrics loaded
                await browser.waitFor('#filter-wrapper');
                await browser.click('#filter-wrapper .level');
                await browser.waitFor('#filter-wrapper .calendar');
                await browser.assert.visible('#filter-wrapper .calendar');

                let activeFilterBtns = await browser.findByText('#filter-wrapper', 'Past Week');
                await browser.assert.not.class(activeFilterBtns[0], 'is-primary');

                const pastWeek = dayjs.utc(currDate).subtract(1, 'week');
                await browser.clickText(
                    '#filter-wrapper .calendar',
                    pastWeek
                        .startOf('week')
                        .add(2, 'days')
                        .format('D')
                );

                activeFilterBtns = await browser.findByText('#filter-wrapper', 'Past Week');
                await browser.assert.class(activeFilterBtns[0], 'is-primary');
                assert.strictEqual(activeFilterBtns.length, 1);

                const rangeStart = await browser.text('#filter-wrapper .day:not(.disabled).highlight-start');
                assert.strictEqual(pastWeek.startOf('week').format('D'), rangeStart[0]);
                const rangeEnd = await browser.text('#filter-wrapper .day:not(.disabled).highlight-end');
                assert.strictEqual(pastWeek.endOf('week').format('D'), rangeEnd[0]);

                await browser.assert.enabled(applyFiltersBtn[0]);
                await browser.clickText('#filter-wrapper', 'Apply Filters');

                // TODO: assert navbar is always available, then metrics loaded
                await browser.waitFor('#filter-wrapper');

                const urlQs = qs.stringify({
                    'timestamp_from': pastWeek.startOf('week').unix(),
                    'timestamp_to': pastWeek.endOf('week').unix()
                });
                await browser.waitForUrl(`${configUrls.reportWeekly}?${urlQs}`);
                await browser.assert.url(`${configUrls.reportWeekly}?${urlQs}`);
            });
        });

        describe('Custom for Basic Users', () => {
            beforeEach(async () => {
                await browser.open(configUrls.reportCustom);
            });

            it('Paywall', async () => {
                await browser.assert.textContains('#custom-report-paywall .paywall-cta h3', 'Would you like to create a Custom Report?');
            });
        });

        describe('Custom', () => {
            before(async () => {
                await testUtils.mockEndpoints(browser, apiEndpoints.premium);
            });

            beforeEach(async () => {
                await browser.open(configUrls.reportCustom);
                await browser.mockDate(currDate, {
                    freeze: true
                });
            });

            after(async () => {
                await browser.requests.clearMocks();
            });

            // SKIP_RESON: needs wendigo to mock before page open
            it.skip('Custom should be empty', async () => {
                await browser.assert.textContains('.title', 'custom report');
                await browser.assert.textContains('#filter-wrapper .tag', 'No date range');

                await browser.click('#filter-wrapper .level');
                await browser.waitFor('#filter-wrapper .calendar');
                await browser.assert.visible('#filter-wrapper .calendar');

                await browser.assert.textContains(
                    '#filter-wrapper',
                    `Select any date range between Jun 26, 2018 and ${dayjs
                        .utc(currDate)
                        .subtract(1, 'day')
                        .format('MMM D, YYYY')}.`
                );
            });

            // SKIP_RESON: needs wendigo to mock before page open
            it.skip('Select Yesterday w/ button', async () => {
                await browser.click('#filter-wrapper .level');
                await browser.waitFor('#filter-wrapper .calendar');
                await browser.assert.visible('#filter-wrapper .calendar');

                const applyFiltersBtn = await browser.findByText('#filter-wrapper', 'Apply Filters');
                await browser.assert.disabled(applyFiltersBtn[0]);

                const yesterdayBtn = await browser.findByText('#filter-wrapper', 'Yesterday');
                await browser.assert.not.class(yesterdayBtn[0], 'is-primary');

                await browser.clickText('#filter-wrapper', 'Yesterday');
                const activeFilterBtns = await browser.findByText('#filter-wrapper', 'Yesterday');
                await browser.assert.class(activeFilterBtns[0], 'is-primary');
                assert.strictEqual(activeFilterBtns.length, 1);
                const yesterday = dayjs.utc(currDate).subtract(1, 'day');
                const selectedDay = await browser.text('#filter-wrapper .day:not(.disabled).highlight-start.highlight-end');
                assert.strictEqual(yesterday.format('D'), selectedDay[0]);

                await browser.assert.enabled(applyFiltersBtn[0]);
                await browser.clickText('#filter-wrapper', 'Apply Filters');

                // TODO: assert navbar is always available, then metrics loaded
                await browser.waitFor('#filter-wrapper');

                const urlQs = qs.stringify({
                    'timestamp_from': yesterday.startOf('day').unix(),
                    'timestamp_to': yesterday.endOf('day').unix()
                });
                await browser.waitForUrl(`${configUrls.reportCustom}?${urlQs}`);
                await browser.assert.url(`${configUrls.reportCustom}?${urlQs}`);
            });

            // SKIP_RESON: needs wendigo to mock before page open
            it.skip('Select Yesterday w/ calendar click', async () => {
                await browser.click('#filter-wrapper .level');
                await browser.waitFor('#filter-wrapper .calendar');
                await browser.assert.visible('#filter-wrapper .calendar');

                const applyFiltersBtn = await browser.findByText('#filter-wrapper', 'Apply Filters');
                await browser.assert.disabled(applyFiltersBtn[0]);

                const yesterday = dayjs.utc(currDate).subtract(1, 'day');
                await browser.clickText('#filter-wrapper .calendar', yesterday.format('D')); // highlight start

                const activeFilterBtns = await browser.findByText('#filter-wrapper', 'Yesterday');
                await browser.assert.class(activeFilterBtns[0], 'is-primary');
                assert.strictEqual(activeFilterBtns.length, 1);
                const selectedDay = await browser.text('#filter-wrapper .day:not(.disabled).highlight-start.highlight-end');
                assert.strictEqual(yesterday.format('D'), selectedDay[0]);

                await browser.assert.enabled(applyFiltersBtn[0]);
                await browser.clickText('#filter-wrapper', 'Apply Filters');

                // TODO: assert navbar is always available, then metrics loaded
                await browser.waitFor('#filter-wrapper');

                const urlQs = qs.stringify({
                    'timestamp_from': yesterday.startOf('day').unix(),
                    'timestamp_to': yesterday.endOf('day').unix()
                });
                await browser.waitForUrl(`${configUrls.reportCustom}?${urlQs}`);
                await browser.assert.url(`${configUrls.reportCustom}?${urlQs}`);
            });

            it('Select Last Year w/ button', async () => {
                await browser.click('#filter-wrapper .level');
                await browser.waitFor('#filter-wrapper .calendar');
                await browser.assert.visible('#filter-wrapper .calendar');

                const applyFiltersBtn = await browser.findByText('#filter-wrapper', 'Apply Filters');
                await browser.assert.disabled(applyFiltersBtn[0]);
                await browser.clickTextContaining('Last year');
                const activeFilterBtns = await browser.queryAll('.buttons .button.justify-start.is-primary');
                assert.strictEqual(activeFilterBtns.length, 1);
                const lastYear = dayjs.utc().subtract(1, 'year');
                await browser.assert.enabled(applyFiltersBtn[0]);
                await browser.clickText('#filter-wrapper', 'Apply Filters');

                // TODO: assert navbar is always available, then metrics loaded
                await browser.waitFor('#filter-wrapper');

                const urlQs = qs.stringify({
                    'timestamp_from': lastYear
                        .clone()
                        .startOf('year')
                        .unix(),
                    'timestamp_to': lastYear
                        .clone()
                        .endOf('year')
                        .unix()
                });

                await browser.waitForUrl(`${configUrls.reportCustom}?${urlQs}`);
                await browser.assert.url(`${configUrls.reportCustom}?${urlQs}`);
            });
        });
    });
});
