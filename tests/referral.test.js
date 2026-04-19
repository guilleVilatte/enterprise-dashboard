const Wendigo = require('wendigo');

const apiEndpoints = require('./dummy_server/api_endpoints');
const configUrls = require('./config.json').urls;
const waffleWithoutYearly2020 = require('./dummy_server/utils').waffleWithoutYearly2020;

describe('Referral Program', function () {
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

    describe('Referral program page', () => {
        beforeEach(async () => {
            await browser.open(configUrls.referral);
        });

        afterEach(async () => {
            await browser.requests.clearMocks();
        });

        it.skip('Referral only loads if available', async () => {
            await browser.assert.url(configUrls.referral);
            await browser.assert.exists('#main-menu a[href="/referral"]');
            const userInfo = apiEndpoints.getEndpoint('basic', '/api/accounts/user_info');
            userInfo.permissions.can_referral_program = false; // eslint-disable-line camelcase
            await browser.requests.mock('http://localhost:8021/api/accounts/user_info', { body: userInfo });
            await browser.open(configUrls.referral);
            await browser.assert.url(RegExp(`${configUrls.reportMonthly}.*`));
            await browser.assert.not.exists('#main-menu a[href="/referral"]');
        });

        it.skip('User has achieved premium', async () => {
            const redeemRequestMock = await browser.requests.mock('http://localhost:8021/api/referrals/invitations/redeem/', { method: 'POST', body: {} });
            await browser.assert.textContains('#referral-header h3', '13 free months');
            await browser.assert.element('#referral-header div.stars');
            await browser.assert.elements('#referral-header div.stars span.icon > i.star-filled', 5);
            await browser.assert.textContains('#referral-header a:nth-child(1)', '5 accepted');
            await browser.assert.textContains('#referral-header a:nth-child(2)', '2 pending');
            await browser.assert.textContains('#referral-header a:nth-child(3)', '18 purchased');

            const referralStatus = apiEndpoints.getEndpoint('basic', '/api/referral/status/');
            referralStatus.period_end = new Date().getTime() / 1000 + 3 * 3600 - 1; // eslint-disable-line camelcase
            await browser.requests.mock('http://localhost:8021/api/referral/status/', { body: referralStatus });

            await browser.clickText('#referral-header', 'Activate Pro');
            await redeemRequestMock.waitUntilCalled();
            await browser.waitForText('You are Pro!');
        });

        it.skip('User has not invited', async () => {
            const referralStatus = apiEndpoints.getEndpoint('basic', '/api/referral/status/');
            referralStatus.invitations = { P: [], A: [], C: [] };
            referralStatus.premium_purchases = { A: [], C: [] }; // eslint-disable-line camelcase
            await browser.requests.mock('http://localhost:8021/api/referral/status/', { body: referralStatus });
            await browser.open(configUrls.referral);

            await browser.assert.element('#referral-header div.basic-stars');
            await browser.assert.elements('#referral-header div.basic-stars span.icon > i.menu-premium', 5);
            await browser.assert.not.exists('#referral-header button');
        });

        it.skip('User has <5 accepted', async () => {
            const referralStatus = apiEndpoints.getEndpoint('basic', '/api/referral/status/');
            referralStatus.invitations.A = ['asd@qwe.com', 'ase@qwe.com', 'asf@qwe.com'];
            referralStatus.premium_purchases.A = []; // eslint-disable-line camelcase
            await browser.requests.mock('http://localhost:8021/api/referral/status/', { body: referralStatus });
            await browser.open(configUrls.referral);

            await browser.assert.element('#referral-header div.basic-stars');
            await browser.assert.elements('#referral-header div.basic-stars span.icon > i.star-filled', 3);
            await browser.assert.elements('#referral-header div.basic-stars span.icon > i.menu-premium', 2);
            await browser.assert.textContains('#referral-header a:nth-child(1)', '6 accepted');
            await browser.assert.textContains('#referral-header a:nth-child(2)', '2 pending');
            await browser.assert.textContains('#referral-header a:nth-child(3)', '5 purchased');
            await browser.assert.not.exists('#referral-header button');
        });

        it.skip('Timer shows when referral premium active', async () => {
            const referralStatus = apiEndpoints.getEndpoint('basic', '/api/referral/status/');
            referralStatus.period_end = new Date().getTime() / 1000 + 3 * 3600 - 1; // eslint-disable-line camelcase
            await browser.requests.mock('http://localhost:8021/api/referral/status/', { body: referralStatus });
            await browser.open(configUrls.referral);

            await browser.assert.textContains('#referral-header h3', 'You are Pro');
            await browser.assert.text('#referral-header div:nth-child(2) > span.remaining-number', '2');
            await browser.assert.text('#referral-header div:nth-child(3) > span.remaining-number', '59');
        });

        it.skip('Suggestions list is shown', async () => {
            await browser.assert.elements('#suggestions-box > div', 5);

            await browser.assert.exists('#suggestions-box > div:nth-child(1) > a');
            await browser.click('#suggestions-box > div:nth-child(1) > a');
            await browser.wait(1000);
            await browser.assert.exists('#suggestions-box > div:nth-child(1) > a');

            await browser.click('#suggestions-box > div:nth-child(1) > a');
            await browser.wait(1000);
            await browser.click('#suggestions-box > div:nth-child(1) > button');
            await browser.wait(1000);
            await browser.assert.not.exists('#suggestions-box > div:nth-child(5)');

            await browser.assert.requests.url('http://localhost:8021/api/referral/invitations/').exactly(1);
        });

        it.skip('Invites can be sent using input', async () => {
            const sendInvitationRequestMock = await browser.requests.mock('http://localhost:8021/api/referral/invitations/', { method: 'POST', body: {} });
            await browser.type('#referral-invite input:not([readonly])', 'my@ema.il');
            await browser.clickText('#referral-invite button.is-primary.is-outlined', 'Invite');
            await sendInvitationRequestMock.waitUntilCalled();
            await browser.clickTextContaining('#referral-header', 'pending');
            await browser.waitFor('.modal .modal-content');
            await browser.assert.text('.modal .level-item span', 'my@ema.il');
        });

        it.skip('Short link input contains link', async () => {
            await browser.assert.value('#referral-invite-share-input', 'http://localhost:8123/ref/84023a4e');
        });

        it.skip('Accepted invitations modal', async () => {
            await browser.click('#referral-header a:nth-child(1)');
            await browser.assert.textContains('#emailmeter-app > .modal .modal-content h2', 'Accepted invitations');
            await browser.assert.elements('#emailmeter-app > .modal .modal-content div.tag.has-text-success.has-background-green-light', 2);
            await browser.assert.elements('#emailmeter-app > .modal .modal-content div.tag.is-green', 3);
            await browser.assert.not.textContains('#emailmeter-app > .modal .modal-content', 'Resend');
        });

        it.skip('Pending invitations modal', async () => {
            await browser.click('#referral-header a:nth-child(2)');
            await browser.assert.textContains('#emailmeter-app > .modal .modal-content h2', 'Pending invitation');
            await browser.assert.elements('#emailmeter-app > .modal .modal-content div.tag.has-text-grey-darker', 2);
            await browser.click('#emailmeter-app > .modal > .modal-content > div:nth-child(1) a');
            await browser.wait();
            await browser.assert.requests.url('http://localhost:8021/api/referral/invitations/').exactly(1);
        });

        it.skip('Purchases modal', async () => {
            await browser.click('#referral-header a:nth-child(3)');
            await browser.assert.textContains('#emailmeter-app > .modal .modal-content h2', 'Purchased Pro');
            await browser.assert.elements('#emailmeter-app > .modal .modal-content div.tag.has-text-success.has-background-green-light', 13);
            await browser.assert.elements('#emailmeter-app > .modal .modal-content div.tag.is-green', 5);
            await browser.assert.not.textContains('#emailmeter-app > .modal .modal-content', 'Resend');
        });
    });

    describe('Invitation widget in Report page', () => {
        beforeEach(async () => {
            await browser.open(configUrls.report);
        });

        afterEach(async () => {
            await browser.requests.clearMocks();
        });

        it.skip('Show invite friends widget', async () => {
            await browser.requests.mock('http://localhost:8021/wafflejs', { body: waffleWithoutYearly2020 });
            await browser.open(configUrls.report);
            const userInfo = apiEndpoints.getEndpoint('basic', '/api/accounts/user_info');
            userInfo.permissions.can_referral_program = true; // eslint-disable-line camelcase
            await browser.requests.mock('http://localhost:8021/api/accounts/user_info', { body: userInfo });
            await browser.waitFor('#invite-friends-widget', 10000);
            await browser.assert.textContains('#suggestions-box div:nth-child(1) div h2', 'Olga Yates');
            await browser.click('.referral-dropdown-trigger');
            await browser.waitUntilNotVisible('#suggestions-box', 1000);
            await browser.requests.removeMock('http://localhost:8021/wafflejs');
        });

        it.skip('Reject suggestion', async () => {
            await browser.waitFor('#invite-friends-widget', 2000);
            await browser.assert.textContains('#suggestions-box div:nth-child(1) div h2', 'Olga Yates');
            await browser.click('#suggestions-box div:nth-child(1) .cancel');
            await browser.waitForText('Lillian Montgomery', 5000);
        });

        it.skip('Invite suggestion', async () => {
            await browser.requests.mock('http://localhost:8021/wafflejs', { body: waffleWithoutYearly2020 });
            await browser.open(configUrls.report);
            await browser.waitFor('#invite-friends-widget', 2000);
            await browser.assert.textContains('#suggestions-box div:nth-child(1) div h2', 'Olga Yates');
            await browser.click('#suggestions-box div:nth-child(1) .is-small');
            await browser.waitForText('Lillian Montgomery', 5000);
            await browser.requests.removeMock('http://localhost:8021/wafflejs');
        });
    });
});
