const assert = require('assert');
const Wendigo = require('wendigo');
const dayjs = require('dayjs');

const apiEndpoints = require('./dummy_server/api_endpoints');
const configUrls = require('./config.json').urls;
const testUtils = require('./dummy_server/utils');

describe('Team', function () {
    this.timeout(10000);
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

    describe('Basic User', () => {
        before(async () => {
            await browser.open(configUrls.team);
        });

        it('User Views Team Paywall', async () => {
            await browser.assert.textContains('#team h2', 'Team View');
            await browser.assert.textContains('#team h2', 'Looks like it’s just you!');
            await browser.assert.exists('#team button.is-premium');
            await browser.click('#team button.is-premium');
            // TODO update configUrls with inner renaming - ${configUrls.upgrade}
            await browser.assert.url('http://localhost:8021/checkout/select-product?kind=team');
        });
    });

    describe('Premium User without Team', () => {
        before(async () => {
            await testUtils.mockEndpoints(browser, apiEndpoints.premium);
        });

        beforeEach(async () => {
            await browser.open(configUrls.team);
        });

        after(async () => {
            await browser.requests.clearMocks();
        });

        it('User Views Add Members Paywall', async () => {
            await browser.assert.textContains('#team-premium-paywall h3', "Would you like to see your Team's stats?");
            await browser.assert.textContains('#team div.features', 'Compare statistics');
            await browser.assert.attribute('#team-premium-paywall div.column.is-flex img', 'src', new RegExp('illustration_premium_paywall'));
        });
    });

    describe('Premium User with Team', () => {
        const currDate = new Date(Date.UTC(2018, 11, 27));

        before(async () => {
            await testUtils.mockEndpoints(browser, apiEndpoints.team);

            await browser.requests.mock('http://localhost:8021/bqi/dataset_last_modified', {
                body: currDate.valueOf() / 1000,
                status: 200
            });
        });

        beforeEach(async () => {
            await browser.open(configUrls.team);

            await browser.mockDate(currDate, {
                freeze: true
            });
        });

        after(async () => {
            await browser.requests.clearMocks();
            await browser.clearDateMock();
        });

        it('User Views My Team Empty', async () => {
            await browser.assert.textContains('#my-team', 'My Team');
            await browser.assert.textContains('#filter-wrapper .tag', '-');
            await browser.assert.textContains('#filter-wrapper .tag', 'All users');
        });

        it('User Views My Team with Data', async () => {
            await browser.click('#filter-wrapper .level');
            await browser.waitFor('#filter-wrapper .calendar');
            await browser.assert.visible('#filter-wrapper .calendar');

            await browser.clickText('Yesterday');

            await browser.clickText('Clear all');
            await browser.assert.textContains('#filter-wrapper .email-list-wrapper', 'ford@emailmeter.com');
            await browser.assert.textContains('#filter-wrapper .email-list-wrapper', 'angry@koala.com');

            const teamMembers = await browser.queryAll('#my-team .email-list-wrapper .email-list .field input');
            assert.strictEqual(teamMembers.length, 3);

            await browser.click(teamMembers[0]);
            await browser.click(teamMembers[1]);

            await browser.clickText('#filter-wrapper', 'Apply Filters');
            const pastDay = dayjs.utc().subtract(1, 'day');
            const timestampFrom = pastDay.startOf('day').unix();
            const timestampTo = pastDay.endOf('day').unix();
            const day = pastDay.format('MMM D, YYYY');
            await browser.assert.textContains('#my-team #filter-wrapper .level .tag', `${day} - ${day}`);
            await browser.assert.textContains('#my-team #filter-wrapper .level .tag', '2 users');
            // TODO FIX DUMMY DATA
            await browser.waitForUrl(`http://localhost:8021/team?timestamp_from=${timestampFrom}&timestamp_to=${timestampTo}&user_ids=117832155499128189536,117832155499128189436`);
            await browser.assert.url(`http://localhost:8021/team?timestamp_from=${timestampFrom}&timestamp_to=${timestampTo}&user_ids=117832155499128189536,117832155499128189436`);

            await browser.waitFor('#team .VueTables', 2000);

            await browser.assert.text('#team .VueTables thead tr:nth-child(1) th:nth-child(1)', '');
            await browser.assert.textContains('#team .VueTables thead tr:nth-child(1) th:nth-child(2)', 'Received messages');
            await browser.assert.textContains('#team .VueTables thead tr:nth-child(1) th:nth-child(3)', 'Sent messages');
            await browser.assert.textContains('#team .VueTables thead tr:nth-child(1) th:nth-child(4)', 'Response rate');
            await browser.assert.textContains('#team .VueTables thead tr:nth-child(1) th:nth-child(5)', 'Avg Response Time');
            await browser.assert.textContains('#team .VueTables tbody tr:nth-child(1) td:nth-child(1)', 'Angry Koala');
            await browser.assert.textContains('#team .VueTables tbody tr:nth-child(1) td:nth-child(1)', 'angry@koala.com');

            await browser.assert.textContains('#team .VueTables tbody tr:nth-child(2) td:nth-child(1)', 'Team average');
            await browser.assert.textContains('#team .VueTables tbody tr:nth-child(2) td:nth-child(1)', 'Average calculated for team users');

            await browser.assert.textContains('#team .VueTables tbody tr:nth-child(3) td:nth-child(1)', 'Ford Prefect');
            await browser.assert.textContains('#team .VueTables tbody tr:nth-child(3) td:nth-child(1)', 'ford@emailmeter.com');
        });

        it('Product pill', async () => {
            await browser.assert.textContains('.product-pill', 'TEAMS (3)');
        });
    });

    describe('Premium User (team member)', () => {
        before(async () => {
            const userInfo = apiEndpoints.getEndpoint('basic', '/api/accounts/user_info');
            userInfo.client.product = 'premium';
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
            await browser.requests.mock('http://localhost:8021/api/accounts/user_info', {
                body: userInfo,
                method: 'GET',
                status: 200
            });
        });

        beforeEach(async () => {
            await browser.open(configUrls.team);
        });

        after(async () => {
            await browser.requests.clearMocks();
        });

        it('Go to Team redirects to Report', async () => {
            await browser.assert.url(new RegExp(configUrls.report));
            // http://localhost:8022/api/teams/invitations/received/
        });
    });
});
