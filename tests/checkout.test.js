/* eslint-disable max-lines */
const Wendigo = require('wendigo');

const apiEndpoints = require('./dummy_server/api_endpoints');
const configUrls = require('./config.json').urls;
const testUtils = require('./dummy_server/utils');
const stripe3dSecureData = require('./stripe_3dsecure_data');

function getPreCheckoutSetupMock(browser) {
    return browser.requests.mock('http://localhost:8021/api/billing/pre-checkout/setup/', {
        // eslint-disable-next-line camelcase
        body: { client_secret: 'seti_1IDu0lGvaNOCXIpXlMxTqaxI_secret_IpZ9WzfdBmV3RVoaNkFEZowZbA2IMdy' },
        method: 'POST',
        status: 200
    });
}

function getConfirmMock(browser) {
    return browser.requests.mock(stripe3dSecureData.confirmUrl, {
        body: `{
            "id": "seti_1IDu0lGvaNOCXIpXlMxTqaxI",
            "object": "setup_intent",
            "allowed_source_types": [
              "card"
            ],
            "amount": 18000,
            "canceled_at": null,
            "cancellation_reason": null,
            "capture_method": "automatic",
            "client_secret": "seti_1IDu0lGvaNOCXIpXlMxTqaxI_secret_IpZ9WzfdBmV3RVoaNkFEZowZbA2IMdy",
            "confirmation_method": "automatic",
            "created": 1592212566,
            "currency": "usd",
            "description": null,
            "last_payment_error": null,
            "livemode": false,
            "next_action": null,
            "next_source_action": null,
            "payment_method": "pm_1GuEQFGvaNOCXIpXCX7nA6X3",
            "payment_method_types": [
              "card"
            ],
            "receipt_email": null,
            "setup_future_usage": "off_session",
            "shipping": null,
            "source": null,
            "status": "succeeded"
          }`,
        method: 'POST',
        status: 200
    });
}

describe('Checkout', function () {
    this.timeout(20000);
    this.retries(3);
    /**
     * @type {Wendigo.Browser}
     */
    let browser;

    before(async () => {
        browser = await Wendigo.createBrowser();
    });

    afterEach(async () => {
        await browser.requests.clearMocks();
    });

    after(async () => {
        await browser.close();
    });

    it('Single User', async () => {
        const preCheckoutSetupMock = await getPreCheckoutSetupMock(browser);

        const stripeConfirm = await getConfirmMock(browser);

        const checkoutMock = await browser.requests.mock('http://localhost:8021/api/billing/checkout/', {
            body: {},
            method: 'POST',
            status: 200
        });

        await browser.open(configUrls.upgrade);
        // TODO update configUrls with inner renaming - ${configUrls.upgrade}
        await browser.assert.url(`http://localhost:8021/checkout/select-product`);

        const forMe = '.box > .columns > .column:nth-child(1) .plan-box';
        await browser.click(forMe);
        await browser.assert.class(forMe, 'active-plan');
        // assert sumamry

        await browser.clickText('Continue');

        await browser.waitForUrl(configUrls.getPremiumPay);
        await browser.assert.url(configUrls.getPremiumPay);

        await browser.assert.disabled('#stripe-box button');
        await browser.type('#stripe-box input', 'Joe Koala');
        await browser.assert.value('#stripe-box input', 'Joe Koala');
        await browser.assert.disabled('#stripe-box button');

        const stripeData = {
            cardNo: '4242424242424242',
            cardExp: '04/50',
            cardCvv: '420',
            postalCode: '42024'
        };
        await testUtils.fillStripeModal(browser, stripeData);

        const userMock = await browser.requests.mock('http://localhost:8021/api/accounts/user_info', {
            body: apiEndpoints.getEndpoint('premium', '/api/accounts/user_info'),
            method: 'GET',
            status: 200
        });

        const teamsMock = await browser.requests.mock('http://localhost:8021/api/teams/', {
            body: apiEndpoints.getEndpoint('premium', '/api/teams/'),
            method: 'GET',
            status: 200
        });

        const payNow = await browser.findByTextContaining('#checkout', 'Pay now');
        await browser.waitUntilEnabled(payNow[0], 1000);
        await browser.click(payNow[0]);

        await preCheckoutSetupMock.waitUntilCalled(2000);
        await stripeConfirm.waitUntilCalled(2000);
        await checkoutMock.waitUntilCalled(2000);
        await userMock.waitUntilCalled(2000);
        await teamsMock.waitUntilCalled(2000);
        await browser.assert.url(new RegExp(configUrls.report));
    });

    it('Discount coupon', async () => {
        const COUPON = '1MONTHFREE';
        const discountCouponMock = await browser.requests.mock(`http://localhost:8021/api/billing/promotions/${COUPON}/`, {
            body: {
                'id': '1MONTHFREE',
                'object': 'coupon',
                'amount_off': null,
                'created': 1564505369,
                'currency': null,
                'duration': 'repeating',
                'duration_in_months': 1,
                'livemode': false,
                'max_redemptions': null,
                'metadata': {},
                'name': '1 month free',
                'percent_off': 100.0,
                'redeem_by': null,
                'times_redeemed': 1,
                'valid': true
            },
            method: 'GET',
            status: 200
        });

        await browser.open(`${configUrls.upgrade}/select-product?discountCode=${COUPON}`);

        await browser.assert.exists('#discount-code');

        const forMe = '.box > .columns > .column:nth-child(1) .plan-box';
        await browser.click(forMe);
        await browser.assert.class(forMe, 'active-plan');

        await browser.assert.not.exists('#cart #discount-code-notification');

        await browser.assert.value('#discount-code input', COUPON);
        await browser.clickText('#discount-code', 'Apply');

        await discountCouponMock.waitUntilCalled();
        await browser.assert.exists('#cart #discount-code-notification');
        await browser.assert.exists('#discount-code img');
        await browser.assert.textContains('#discount-code button.button.is-rounded', 'Applied');
    });

    it('Discount coupon fails', async () => {
        const COUPON = '1MONTHFREE';
        const discountCouponMock = await browser.requests.mock(`http://localhost:8021/api/billing/promotions/${COUPON}/`, {
            body: {},
            method: 'GET',
            status: 404
        });

        await browser.open(`${configUrls.upgrade}/select-product?discountCode=${COUPON}`);

        await browser.assert.exists('#discount-code');

        const forMe = '.box > .columns > .column:nth-child(1) .plan-box';
        await browser.click(forMe);
        await browser.assert.class(forMe, 'active-plan');

        await browser.assert.not.exists('#cart #discount-code-notification');

        await browser.assert.value('#discount-code input', COUPON);
        await browser.clickText('#discount-code', 'Apply');

        await discountCouponMock.waitUntilCalled();
        await browser.assert.textContains('#discount-code', 'Coupon not found.');
        await browser.assert.not.exists('#cart #discount-code-notification');
    });

    it('Team', async () => {
        const preCheckoutSetupMock = await getPreCheckoutSetupMock(browser);

        const stripeConfirm = await browser.requests.mock(stripe3dSecureData.confirmUrl, {
            body: `{
                "id": "seti_1IDu0lGvaNOCXIpXlMxTqaxI",
                "object": "payment_intent",
                "allowed_source_types": [
                  "card"
                ],
                "amount": 18000,
                "canceled_at": null,
                "cancellation_reason": null,
                "capture_method": "automatic",
                "client_secret": "seti_1IDu0lGvaNOCXIpXlMxTqaxI_secret_IpZ9WzfdBmV3RVoaNkFEZowZbA2IMdy",
                "confirmation_method": "automatic",
                "created": 1592212566,
                "currency": "usd",
                "description": null,
                "last_payment_error": null,
                "livemode": false,
                "next_action": null,
                "next_source_action": null,
                "payment_method": "pm_1GuEQFGvaNOCXIpXCX7nA6X3",
                "payment_method_types": [
                  "card"
                ],
                "receipt_email": null,
                "setup_future_usage": "off_session",
                "shipping": null,
                "source": null,
                "status": "succeeded"
              }`,
            method: 'POST',
            status: 200
        });

        const checkoutMock = await browser.requests.mock('http://localhost:8021/api/billing/checkout/', {
            body: {},
            method: 'POST',
            status: 200
        });

        await browser.open(configUrls.upgrade);

        const forMeAndTeam = '.box > .columns > .column:nth-child(2) .plan-box';
        await browser.click(forMeAndTeam);
        await browser.assert.class(forMeAndTeam, 'active-plan');
        await browser.type('#create-team input.input', 'foo@bar.com');
        await browser.clickTextContaining('#create-team', 'Invite');

        // assert sumamry

        const continueBtn = await browser.findByText('#checkout', 'Continue');
        await browser.waitUntilEnabled(continueBtn[0]);
        await browser.click(continueBtn[0]);

        await browser.waitForUrl(configUrls.getPremiumPay);
        await browser.assert.url(configUrls.getPremiumPay);

        await browser.assert.disabled('#stripe-box button');
        await browser.type('#stripe-box input', 'Joe Koala');
        await browser.assert.value('#stripe-box input', 'Joe Koala');
        await browser.assert.disabled('#stripe-box button');

        const stripeData = {
            cardNo: '4242424242424242',
            cardExp: '04/50',
            cardCvv: '420',
            postalCode: '42024'
        };
        await testUtils.fillStripeModal(browser, stripeData);

        const userMock = await browser.requests.mock('http://localhost:8021/api/accounts/user_info', {
            body: apiEndpoints.getEndpoint('team', '/api/accounts/user_info'),
            method: 'GET',
            status: 200
        });

        const teamsMock = await browser.requests.mock('http://localhost:8021/api/teams/', {
            body: apiEndpoints.getEndpoint('team', '/api/teams/'),
            method: 'GET',
            status: 200
        });

        const invitationsMock = await browser.requests.mock('http://localhost:8021/api/teams/invitations/', {
            body: apiEndpoints.getEndpoint('team', '/api/teams/invitations/'),
            method: 'GET',
            status: 200
        });

        const payNow = await browser.findByTextContaining('#checkout', 'Pay now');
        await browser.waitUntilEnabled(payNow[0], 1000);
        await browser.click(payNow[0]);

        // await browser.requests.waitForRequest('https://api.stripe.com/v1/tokens');
        await preCheckoutSetupMock.waitUntilCalled(2000);
        await stripeConfirm.waitUntilCalled(2000);
        await checkoutMock.waitUntilCalled(2000);
        await userMock.waitUntilCalled(2000);
        await teamsMock.waitUntilCalled(2000);
        await invitationsMock.waitUntilCalled(2000);
        await browser.assert.url(configUrls.teamManagement);
    });

    it('Fails', async () => {
        const preCheckoutSetupMock = await getPreCheckoutSetupMock(browser);

        const stripeConfirm = await browser.requests.mock(stripe3dSecureData.confirmUrl, {
            body: { error: 'Unable to finish checkout' },
            method: 'POST',
            status: 400
        });

        await browser.open(configUrls.upgrade);

        const forMe = '.box > .columns > .column:nth-child(1) .plan-box';
        await browser.click(forMe);

        await browser.clickText('Continue');

        await browser.assert.disabled('#stripe-box button');
        await browser.type('#stripe-box input', 'Joe Koala');
        await browser.assert.value('#stripe-box input', 'Joe Koala');
        await browser.assert.disabled('#stripe-box button');

        const stripeData = {
            cardNo: '4000 0000 0000 9987',
            cardExp: '04/50',
            cardCvv: '420',
            postalCode: '42024'
        };
        await testUtils.fillStripeModal(browser, stripeData);

        const payNow = await browser.findByTextContaining('#checkout', 'Pay now');
        await browser.waitUntilEnabled(payNow[0], 1000);
        await browser.click(payNow[0]);

        await preCheckoutSetupMock.waitUntilCalled(2000);
        await stripeConfirm.waitUntilCalled(2000);

        await browser.waitFor('#checkout-error');
        await browser.assert.visible('#checkout-error');
    });

    it.skip('3D secure', async () => {
        const preCheckoutSetupMock = await getPreCheckoutSetupMock(browser);

        const stripeConfirm = await browser.requests.mock(stripe3dSecureData.confirmUrl, {
            body: stripe3dSecureData.setupIntent,
            method: 'POST',
            status: 200
        });

        const setupIntentMock = await browser.requests.mock(stripe3dSecureData.setupIntentUrl, { body: stripe3dSecureData.setupIntent, auto: false });

        const challengeMock = await browser.requests.mock(stripe3dSecureData.challengeUrl, {
            body: stripe3dSecureData.stripe3dSecureHtml,
            method: 'POST',
            status: 200
        });

        const challengeCompleteMock = await browser.requests.mock(stripe3dSecureData.challengeCompleteUrl, {
            body: stripe3dSecureData.challengeCompleteResponse,
            method: 'POST'
        });

        const completeMock = await browser.requests.mock(stripe3dSecureData.completeUrl, {
            body: stripe3dSecureData.stripe3dSecureChallengeCompleteHtml,
            method: 'POST',
            status: 200
        });
        const checkoutMock = await browser.requests.mock('http://localhost:8021/api/billing/checkout/', {
            body: {},
            method: 'POST',
            status: 200
        });

        await browser.open(configUrls.upgrade);

        const forMe = '.box > .columns > .column:nth-child(1) .plan-box';
        await browser.click(forMe);

        await browser.clickText('Continue');

        await browser.assert.disabled('#stripe-box button');
        await browser.type('#stripe-box input', 'Joe Koala');
        await browser.assert.value('#stripe-box input', 'Joe Koala');
        await browser.assert.disabled('#stripe-box button');

        const stripeData = {
            cardNo: '4000 0000 0000 3220',
            cardExp: '04/50',
            cardCvv: '222'
        };
        await testUtils.fillStripeModal(browser, stripeData);

        const payNow = (await browser.findByTextContaining('#checkout', 'Pay now'))[0];
        await browser.waitUntilEnabled(payNow, 1000);
        await browser.click(payNow);
        const setupIntentCompleteMock = browser.requests.waitForRequest(stripe3dSecureData.setupIntentUrl, 5000).then(async () => {
            await browser.requests.removeMock(stripe3dSecureData.setupIntentUrl);
            const completedsetupIntent = Object.assign({}, stripe3dSecureData.setupIntent, { 'status': 'succeeded', 'next_action': null, 'next_source_action': null });
            const newMock = browser.requests.mock(stripe3dSecureData.setupIntentUrl, { body: completedsetupIntent });
            setupIntentMock.trigger();
            return newMock;
        });
        await setupIntentMock.waitUntilCalled(2000);
        await preCheckoutSetupMock.waitUntilCalled(2000);

        await stripeConfirm.waitUntilCalled(2000);

        await challengeMock.waitUntilCalled(2000);
        await challengeCompleteMock.waitUntilCalled(2000);
        await (await setupIntentCompleteMock).waitUntilCalled(5000);
        await completeMock.waitUntilCalled(2000);
        await checkoutMock.waitUntilCalled(2000);
    });

    it('Fails declined', async () => {
        const issuesItem = 'Your card was declined.';
        const preCheckoutSetupMock = await getPreCheckoutSetupMock(browser);

        const stripeConfirm = await browser.requests.mock(stripe3dSecureData.confirmUrl, {
            body: { error: issuesItem },
            method: 'POST',
            status: 400
        });

        await browser.open(configUrls.upgrade);

        const forMe = '.box > .columns > .column:nth-child(1) .plan-box';
        await browser.click(forMe);

        await browser.clickText('Continue');

        await browser.assert.disabled('#stripe-box button');
        await browser.type('#stripe-box input', 'Joe Koala');
        await browser.assert.value('#stripe-box input', 'Joe Koala');
        await browser.assert.disabled('#stripe-box button');

        const stripeData = {
            cardNo: '4000 0000 0000 0002',
            cardExp: '04/50',
            cardCvv: '222'
        };
        await testUtils.fillStripeModal(browser, stripeData);

        const payNow = await browser.findByTextContaining('#checkout', 'Pay now');
        await browser.waitUntilEnabled(payNow[0], 1000);
        await browser.click(payNow[0]);

        await preCheckoutSetupMock.waitUntilCalled(2000);
        await stripeConfirm.waitUntilCalled(2000);

        await browser.waitFor('#checkout-error');
        await browser.assert.visible('#checkout-error');
    });

    describe('Premium (team member)', () => {
        it('Upgrade redirects to Report', async () => {
            const userInfo = apiEndpoints.getEndpoint('basic', '/api/accounts/user_info');
            userInfo.client.has_active_subscription = true; // eslint-disable-line
            await browser.requests.mock('http://localhost:8021/api/accounts/user_info', {
                body: userInfo,
                method: 'GET',
                status: 200
            });

            await browser.open(configUrls.upgrade);
            await browser.assert.url(new RegExp(configUrls.report));
        });
    });
});
