/* eslint-disable-line max-lines */
const assert = require('assert');
const Wendigo = require('wendigo');

const apiEndpoints = require('./dummy_server/api_endpoints');
const configUrls = require('./config.json').urls;
const testUtils = require('./dummy_server/utils');

describe('My Account', function () {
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

    describe('Basic User', () => {
        beforeEach(async () => {
            await browser.open(configUrls.account);
        });

        it('Go to My Account redirects to Report', async () => {
            await browser.assert.url(new RegExp(configUrls.report));
        });
    });

    describe('Premium User', () => {
        beforeEach(async () => {
            await testUtils.mockEndpoints(browser, apiEndpoints.premium);
            await browser.open(configUrls.account);
        });

        it('Go to My Account', async () => {
            await browser.waitForUrl(configUrls.account);
            await browser.assert.url(configUrls.account);
        });

        it('Subscription card', async () => {
            await browser.assert.textContains('#plan p', 'Pro Batch [Test Mod]');
            await browser.assert.textContains('#plan p', '$50.00/month');
        });

        it('Payment method card', async () => {
            await browser.assert.textContains('#payment-method p', '•••• 3220');
            await browser.assert.textContains('#payment-method p', '02/2022');
        });

        it('Billing info card', async () => {
            await browser.assert.textContains('#billing-info p', 'Joe Koala');
            await browser.assert.textContains('#billing-info p', 'wattsnicole@thomas.org');
            await browser.assert.textContains('#billing-info p', 'Calle del Eucalipto 123');
            await browser.assert.textContains('#billing-info p', 'Madrid, M 28012');
            await browser.assert.textContains('#billing-info p', 'Spain');
        });

        it('Invoices table', async () => {
            const tableElements = await browser.queryAll('#account .box table tbody tr');
            assert.strictEqual(tableElements.length, 3);
            await browser.assert.text(tableElements[0], '11/30/2018 4A4FE65-0003 1 mailbox × Email Meter Pro (at $50.00 / month) $50.00  Download');
            await browser.assert.text(tableElements[1], '10/30/2018 4A4FE65-0002 1 mailbox × Email Meter Pro (at $50.00 / month) $50.00  Download');
            await browser.assert.text(tableElements[2], '09/30/2018 4A4FE65-0001 1 mailbox × Email Meter Pro (at $50.00 / month) $50.00  Download');
        });

        it.skip('User cancels Premium', async () => {
            const cancelSubscriptionMock = await browser.requests.mock('http://localhost:8021/api/billing/subscriptions/sub_E4JVfok27J3MFf/cancel/', {
                body: {},
                method: 'POST',
                status: 200
            });

            const baremetricsMock = await browser.requests.mock('https://cancel.baremetrics.com/v1/events', {
                body: { 'ok': '' },
                method: 'POST',
                status: 200
            });

            // eslint-disable-next-line max-nested-callbacks
            await browser.waitFor(() => {
                return window.barecancel && !window.barecancel.loading;
            }, 1000);

            await browser.click('#barecancel-trigger');
            await browser.waitFor('.bm-cancel');

            await browser.wait(75);
            await browser.waitFor('.bm-row-cell:nth-of-type(1) input:not(:checked)');
            await browser.assert.not.checked('.bm-row-cell:nth-of-type(1) input');
            await browser.waitAndClick('.bm-row-cell:nth-of-type(1)');
            await browser.waitFor('.bm-row-cell:nth-of-type(1) input:checked');
            await browser.waitAndClick('.bm-action-submit');

            await baremetricsMock.waitUntilCalled(1000);
            await browser.waitUntilNotVisible('.bm-cancel');
            await browser.assert.not.visible('.bm-cancel');

            await cancelSubscriptionMock.waitUntilCalled();
            await browser.waitForUrl(configUrls.cancelled);
            await browser.assert.url(configUrls.cancelled);
        });

        it.skip('User cancels Premium despite BM returning error', async () => {
            const cancelSubscriptionMock = await browser.requests.mock('http://localhost:8021/api/billing/subscriptions/sub_E4JVfok27J3MFf/cancel/', {
                body: {},
                method: 'POST',
                status: 200
            });

            const baremetricsMock = await browser.requests.mock('https://cancel.baremetrics.com/v1/events', {
                body: { 'error': 'Subscription not found' },
                method: 'POST',
                status: 422
            });

            // eslint-disable-next-line max-nested-callbacks
            await browser.waitFor(() => {
                return window.barecancel && !window.barecancel.loading;
            }, 1000);

            await browser.click('#barecancel-trigger');
            await browser.waitFor('.bm-cancel');

            await browser.wait(75);
            await browser.waitFor('.bm-row-cell:nth-of-type(1) input:not(:checked)');
            await browser.assert.not.checked('.bm-row-cell:nth-of-type(1) input');
            await browser.waitAndClick('.bm-row-cell:nth-of-type(1)');
            await browser.waitFor('.bm-row-cell:nth-of-type(1) input:checked');
            await browser.waitAndClick('.bm-action-submit');

            await baremetricsMock.waitUntilCalled(1000);
            await browser.waitUntilNotVisible('.bm-cancel');
            await browser.assert.not.visible('.bm-cancel');

            await cancelSubscriptionMock.waitUntilCalled();
            await browser.waitForUrl(configUrls.cancelled);
            await browser.assert.url(configUrls.cancelled);
        });

        it.skip('User tries to cancel without a reason', async () => {
            // eslint-disable-next-line max-nested-callbacks
            await browser.waitFor(() => {
                return window.barecancel && !window.barecancel.loading;
            }, 1000);

            await browser.click('#barecancel-trigger');
            await browser.waitFor('.bm-cancel');

            await browser.wait(75);
            await browser.waitAndClick('.bm-action-submit');

            await browser.waitFor('.bm-modal-error', 1000);
            await browser.assert.textContains('.bm-modal-error', 'Please select a cancellation reason');
        });

        it.skip('User opens cancel screen but keeps Premium', async () => {
            // eslint-disable-next-line max-nested-callbacks
            await browser.waitFor(() => {
                return window.barecancel && !window.barecancel.loading;
            }, 1000);

            await browser.click('#barecancel-trigger');
            await browser.waitFor('.bm-cancel');

            await browser.wait(75);
            await browser.waitAndClick('.bm-cancel div.bm-modal-action > a');
            await browser.waitUntilNotVisible('.bm-cancel');
            await browser.assert.not.visible('.bm-cancel');
        });

        it('Edit payment method with token', async () => {
            await browser.requests.removeMock('http://localhost:8021/api/billing/customer/', 'GET');
            const customerToken = {
                'customer': {
                    'id': 'cus_E4JVZr41JEtnyH',
                    'description': 'This is a test customer',
                    'email': 'wattsnicole@thomas.org',
                    'shipping': {
                        'address': {
                            'city': 'Madrid',
                            'country': 'ES',
                            'line1': 'Calle del Eucalipto 123',
                            'line2': '',
                            'postal_code': '28012',
                            'state': 'M'
                        },
                        'name': 'Joe Koala',
                        'phone': null
                    },
                    'sources': {
                        'object': 'list',
                        'data': [
                            {
                                'id': 'card_1DcAsOGvaNOCXIpXiZ44btDZ',
                                'brand': 'Visa',
                                'customer': 'cus_E4JVZr41JEtnyH',
                                'exp_month': 12,
                                'exp_year': 2019,
                                'last4': '4242'
                            }
                        ],
                        'has_more': false,
                        'total_count': 1,
                        'url': '/v1/customers/cus_E4JVZr41JEtnyH/sources'
                    },
                    'subscriptions': {
                        'object': 'list',
                        'data': [
                            {
                                'id': 'sub_E4JVfok27J3MFf',
                                'plan': {
                                    'id': 'plan_E1MeszvQJQ2Qbg',
                                    'amount': 5000,
                                    'interval': 'month',
                                    'nickname': 'Pro Batch [Test Mod]',
                                    'metadata': {
                                        'displayName': 'Pro Batch [Test Mod]'
                                    }
                                },
                                'quantity': 1,
                                'start': 1543580050,
                                'status': 'active',
                                'tax_percent': null,
                                'trial_end': null,
                                'trial_start': null
                            }
                        ],
                        'has_more': false,
                        'total_count': 1,
                        'url': '/v1/customers/cus_E4JVZr41JEtnyH/subscriptions'
                    },
                    'tax_info': null,
                    'tax_info_verification': null
                }
            };
            const customer = await browser.requests.mock('http://localhost:8021/api/billing/customer/', {
                body: customerToken,
                method: 'GET',
                status: 200
            });

            const customerUpdated = await browser.requests.mock('http://localhost:8021/api/billing/customer/', {
                body: customerToken,
                method: 'PUT',
                status: 200
            });

            await browser.open(configUrls.account);
            await customer.waitUntilCalled(2000);
            await browser.clickText('Edit', 0);
            await browser.waitFor('.modal-content');

            const saveBtn = await browser.findByText('.modal-content', 'Save');
            await browser.assert.disabled(saveBtn[0]);
            await browser.type('.modal-content input', 'Joe Koala');
            await browser.assert.value('.modal-content input', 'Joe Koala');
            await browser.assert.disabled(saveBtn[0]);

            const stripeData = {
                cardNo: '4242424242424242',
                cardExp: '04/50',
                cardCvv: '420',
                postalCode: '42024'
            };

            await testUtils.fillStripeCard(browser, stripeData);
            await browser.waitUntilEnabled(saveBtn[0]);
            await browser.click(saveBtn[0]);

            await browser.requests.waitForRequest('https://api.stripe.com/v1/tokens');
            await customerUpdated.waitUntilCalled(2000);

            await browser.waitFor('.notification');
            await browser.assert.textContains('.notification', 'Done! You’ve updated your payment method successfully.');

            await browser.waitUntilNotVisible('.modal-content', 1000);
            await browser.assert.not.visible('.modal-content');
        });

        it('Edit payment method with paymentMethod', async () => {
            const customerData = apiEndpoints.getEndpoint('premium', ['/api/billing/customer/']);

            const setup = await browser.requests.mock('http://localhost:8021/api/billing/pre-checkout/setup/', {
                body: { 'client_secret': 'seti_1GuEQEGvaNOCXIpXDTfnfAJS_secret_UlDRIPm7YPoIYRGzUpqwOahlC' },
                method: 'POST',
                status: 200
            });

            const stripeConfirm = await browser.requests.mock('https://api.stripe.com/v1/setup_intents/seti_1GuEQEGvaNOCXIpXDTfnfAJS/confirm', {
                body: `{
                    "id": "seti_1GuEQEGvaNOCXIpXDTfnfAJS",
                    "object": "setup_intent",
                    "application": null,
                    "cancellation_reason": null,
                    "client_secret": "seti_1F1yWVGvaNOCXIpXXyr9obLC_secret_FX2b4DD7ONSlUzb7W3069wohesbDn9f",
                    "created": 1564505403,
                    "customer": "cus_F2INecIvuqbucP",
                    "description": null,
                    "last_setup_error": null,
                    "livemode": false,
                    "mandate": null,
                    "metadata": {},
                    "next_action": null,
                    "on_behalf_of": null,
                    "payment_method": "card_1ExW6FGvaNOCXIpX0MMcGxmv",
                    "payment_method_options": {
                      "card": {
                        "request_three_d_secure": "automatic"
                      }
                    },
                    "payment_method_types": [
                      "card"
                    ],
                    "single_use_mandate": null,
                    "status": "succeeded",
                    "usage": "off_session"
                  }`,
                method: 'POST',
                status: 200
            });

            const createPaymentMethod = await browser.requests.mock('http://localhost:8021/api/billing/customer/payment-method/', {
                body: customerData,
                method: 'POST',
                status: 200
            });

            await browser.open(configUrls.account);

            await browser.clickText('Edit', 0);
            await browser.waitFor('.modal-content');

            const saveBtn = await browser.findByText('.modal-content', 'Save');
            await browser.assert.disabled(saveBtn[0]);
            await browser.type('.modal-content input', 'Joe Koala');
            await browser.assert.value('.modal-content input', 'Joe Koala');
            await browser.assert.disabled(saveBtn[0]);

            const stripeData = {
                cardNo: '4242424242424242',
                cardExp: '04/50',
                cardCvv: '420',
                postalCode: '42024'
            };
            await testUtils.fillStripeCard(browser, stripeData);
            await browser.waitUntilEnabled(saveBtn[0]);

            await browser.click(saveBtn[0]);

            await setup.waitUntilCalled(2000);
            await stripeConfirm.waitUntilCalled(2000);
            await createPaymentMethod.waitUntilCalled(2000);

            await browser.waitFor('.notification');
            await browser.assert.textContains('.notification', 'Done! You’ve updated your payment method successfully.');

            await browser.waitUntilNotVisible('.modal-content', 1000);
            await browser.assert.not.visible('.modal-content');
        });

        it('Edit billing info', async () => {
            const customerApiInfo = apiEndpoints.getEndpoint('premium', '/api/billing/customer/');
            customerApiInfo.customer.email = 'angry@koala.co';
            customerApiInfo.customer.shipping.name = 'Angry Koala';
            customerApiInfo.customer.shipping.address = {
                city: 'London',
                country: 'GB',
                line1: 'Calle falsa 123',
                'postal_code': '66666',
                state: 'B'
            };
            const customerMock = await browser.requests.mock('http://localhost:8021/api/billing/customer/', {
                body: customerApiInfo,
                method: 'PUT',
                status: 200
            });

            await browser.open(configUrls.account);

            await browser.clickText('Edit', 1);

            await browser.waitFor('.modal-content');
            await browser.assert.textContains('.modal-content', 'Edit your billing information');

            const saveBtn = await browser.findByText('.modal-content', 'Save');

            await browser.clearValue('.modal-content .name-input');
            await browser.type('.modal-content .name-input', customerApiInfo.customer.shipping.name);
            await browser.clearValue('.modal-content .email-input');
            await browser.type('.modal-content .email-input', customerApiInfo.customer.email);
            await browser.clearValue('.modal-content .country-select');
            await browser.type('.modal-content .country-select', 'United Kingdom');
            await browser.clearValue('.modal-content .state-input');
            await browser.type('.modal-content .state-input', customerApiInfo.customer.shipping.address.state);
            await browser.clearValue('.modal-content .address-input');
            await browser.type('.modal-content .address-input', customerApiInfo.customer.shipping.address.line1);
            await browser.clearValue('.modal-content .city-input');
            await browser.type('.modal-content .city-input', customerApiInfo.customer.shipping.address.city);
            await browser.clearValue('.modal-content .zip-input');
            await browser.type('.modal-content .zip-input', customerApiInfo.customer.shipping.address.postal_code);

            await browser.assert.not.disabled(saveBtn[0]);
            await browser.click(saveBtn[0]);

            await browser.waitFor('.notification');
            await browser.assert.textContains('.notification', 'Done! You’ve updated your billing info successfully.');

            await browser.waitUntilNotVisible('.modal-content', 1000);
            await browser.assert.not.visible('.modal-content');

            await browser.assert.textContains('#billing-info p', customerApiInfo.customer.shipping.name);
            await browser.assert.textContains('#billing-info p', customerApiInfo.customer.email);
            await browser.assert.textContains('#billing-info p', customerApiInfo.customer.shipping.address.line1);
            await browser.assert.textContains(
                '#billing-info p',
                `${customerApiInfo.customer.shipping.address.city}, ${customerApiInfo.customer.shipping.address.state} ${customerApiInfo.customer.shipping.address.postal_code}`
            );
            await browser.assert.textContains('#billing-info p', 'United Kingdom');

            await customerMock.assert.called(1);
        });

        it('Premium Reactivate Plan', async () => {
            const customerData = apiEndpoints.getEndpoint('premium', '/api/billing/customer/');
            customerData.customer.subscriptions.data[0].cancel_at_period_end = true; // eslint-disable-line camelcase
            const customerMock = await browser.requests.mock('http://localhost:8021/api/billing/customer/', {
                body: customerData,
                method: 'GET',
                status: 200
            });

            await browser.open(configUrls.account);

            await customerMock.waitUntilCalled();

            customerData.customer.subscriptions.data[0].cancel_at_period_end = false; // eslint-disable-line camelcase
            const customerMock2 = await browser.requests.mock('http://localhost:8021/api/billing/customer/', {
                body: customerData,
                method: 'GET',
                status: 200
            });

            const renewMock = await browser.requests.mock('http://localhost:8021/api/billing/subscriptions/sub_E4JVfok27J3MFf/renew/', {
                body: {},
                method: 'POST',
                status: 200
            });

            await browser.clickText('#account', 'Reactivate');

            await browser.waitFor('.modal-content');
            await browser.assert.textContains('.modal-content', 'You’re about to reactivate Pro');
            await browser.clickText('.modal-content', 'Ok, reactivate');

            await renewMock.waitUntilCalled();

            await browser.waitFor('.notification');
            await browser.assert.textContains('.notification', 'Welcome back! You’ve successfully reactivated your account.');

            await customerMock.assert.called(1);
            await customerMock2.assert.called(1);
        });
    });

    describe('Premium User (team member)', () => {
        before(async () => {
            const userInfo = apiEndpoints.getEndpoint('basic', '/api/accounts/user_info');
            userInfo.client.product = 'premium';
            await browser.requests.mock('http://localhost:8021/api/accounts/user_info', {
                body: userInfo,
                method: 'GET',
                status: 200
            });

            await browser.open(configUrls.account);
        });

        it('Go to My Account redirects to Report', async () => {
            await browser.assert.url(new RegExp(configUrls.report));
        });
    });

    describe('ExPremium User', () => {
        beforeEach(async () => {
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
            await browser.requests.mock('http://localhost:8021/api/accounts/user_info', {
                body: userInfo,
                method: 'GET',
                status: 200
            });

            const customerData = apiEndpoints.getEndpoint('premium', '/api/billing/customer/');
            customerData.customer.subscriptions.data = [];
            customerData.customer.subscriptions.data.length = 0;
            await browser.requests.mock('http://localhost:8021/api/billing/customer/', {
                body: customerData,
                method: 'GET',
                status: 200
            });

            await testUtils.mockEndpoints(browser, { '/api/billing/invoices/': apiEndpoints.getEndpoint('premium', '/api/billing/invoices/') });
            await browser.open(configUrls.account);
        });

        it('Go to My Account', async () => {
            await browser.waitForUrl(configUrls.account);
            await browser.assert.url(configUrls.account);
        });

        it('Layout', async () => {
            await browser.assert.visible('#plan');
            await browser.assert.not.visible('#payment-method');
            await browser.assert.not.visible('#billing-info');

            const tableElements = await browser.queryAll('#account .box table tbody tr');
            assert.strictEqual(tableElements.length, 3);
        });

        it('Reactivate Premium', async () => {
            await browser.clickText('Reactivate Pro');
            // TODO update configUrls with inner renaming - ${configUrls.upgrade}
            await browser.waitForUrl(new RegExp('http://localhost:8021/checkout'));
            await browser.assert.url(new RegExp('http://localhost:8021/checkout'));
        });

        it('ExPremium subscription interval not null', async () => {
            await browser.open(configUrls.account);
            await browser.assert.url(configUrls.account);
            await browser.assert.not.textContains('.ml-auto , .total-amount', '/null');
        });
    });
});
