import ApiBase from './api_base';
import BillingParser from './parsers/billing_parser';

const BILLING_URLS = {
    checkout: '/api/billing/checkout/',
    trialCheckout: '/api/billing/checkout/trial/',
    customer: '/api/billing/customer/',
    createPaymentMethod: '/api/billing/customer/payment-method/',
    invoices: '/api/billing/invoices/',
    subscriptions: '/api/billing/subscriptions/',
    plans: '/api/billing/plans',
    preCheckoutSetup: '/api/billing/pre-checkout/setup/',
    promotions: '/api/billing/promotions/'
};

export default class BillingApi extends ApiBase {
    static preCheckoutSetup() {
        return this.postData(BILLING_URLS.preCheckoutSetup);
    }

    static createPaymentMethod(paymentMethodId) {
        return this.postData(BILLING_URLS.createPaymentMethod, { 'payment_method_id': paymentMethodId });
    }

    static checkout(billingData) {
        return this.postData(BILLING_URLS.checkout, billingData);
    }

    static trialCheckout(billingData) {
        return this.postData(BILLING_URLS.trialCheckout, billingData);
    }

    static getCustomer() {
        return this.fetchData(BILLING_URLS.customer).then((data) => {
            return BillingParser.parseBillingCustomer(data);
        });
    }

    static updateCustomerInfo(customerData) {
        return this.postData(BILLING_URLS.customer, customerData, 'PUT').then((data) => {
            return BillingParser.parseBillingCustomer(data);
        });
    }

    static getInvoices() {
        return this.fetchData(BILLING_URLS.invoices).then((data) => {
            return BillingParser.parseBillingInvoices(data.data);
        });
    }

    static getSubscriptions() {
        return this.fetchData(BILLING_URLS.subscriptions);
    }

    static updateSubscription(subscriptionId, action) {
        return this.postData(`${BILLING_URLS.subscriptions}${subscriptionId}/${action}/`);
    }

    static getPlans() {
        return this.fetchData(BILLING_URLS.plans).then((data) => {
            return BillingParser.parseBillingPlans(data);
        });
    }

    static getCoupon(promotionCode) {
        return this.fetchData(`${BILLING_URLS.promotions}${promotionCode}/`).then((data) => {
            return BillingParser.parseCouponCode(data);
        });
    }
}
