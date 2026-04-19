import dayjs from 'dayjs';

import BillingApi from '../api/billing_api';
import utils from '../utils/utils';

export default {
    namespaced: true,
    state: {
        customer: null,
        invoices: null,
        plans: null
    },
    mutations: {
        setCustomer(state, customer) {
            state.customer = customer;
        },
        setInvoices(state, invoices) {
            state.invoices = invoices;
        },
        setPlans(state, plans) {
            state.plans = plans;
        }
    },
    getters: {
        subscriptionPeriodEnd: (state) => {
            if (state.customer) return state.customer.subscription.currentPeriodEnd;
            return null;
        },
        daysLeft: (state) => {
            if (state.customer) {
                const date1 = dayjs();
                const date2 = dayjs(state.customer.subscription.currentPeriodEnd * 1000);
                return date2.diff(date1, 'day');
            }
            return null;
        },
        planByName: (state) => (planName) => {
            return state.plans?.find((plan) => {
                return plan.name === planName;
            });
        },
        planById: (state) => (id) => {
            return state.plans?.find((plan) => {
                return plan.id === id;
            });
        },
        pricingString:
            (state) =>
            (quantity, decimals = 0) => {
                const subscription = state.customer.subscription;
                if (quantity === undefined) quantity = subscription.quantity;
                if (subscription.interval === null) return `${utils.formatCurrency(subscription.amount * quantity, decimals)}`;
                return `${utils.formatCurrency(subscription.amount * quantity, decimals)}/${subscription.interval}`;
            },
        isPro: (state) => {
            return state.customer?.subscription?.currentPeriodEnd && state.customer.subscription.currentPeriodEnd > dayjs.utc().unix();
        }
    },
    actions: {
        fetchCustomer(context) {
            return BillingApi.getCustomer().then((customer) => {
                context.commit('setCustomer', customer);
            });
        },
        fetchInvoices(context) {
            return BillingApi.getInvoices().then((invoices) => {
                const nonTrialInvoices = invoices.filter((i) => !i.description?.includes('Trial'));
                context.commit('setInvoices', nonTrialInvoices);
            });
        },
        fetchPlans(context) {
            return BillingApi.getPlans().then((plans) => {
                context.commit('setPlans', plans);
            });
        },
        checkout(context, checkoutData) {
            return BillingApi.checkout(checkoutData).then(async () => {
                await context.dispatch('team/fetchTeams', null, { root: true });
                const requests = [context.dispatch('fetchCustomer'), context.dispatch('fetchInvoices'), context.dispatch('user/fetchUser', null, { root: true })];
                if (checkoutData.emails.length > 0) requests.push(context.dispatch('team/fetchInvitations', null, { root: true }));
                return Promise.all(requests);
            });
        },
        trialCheckout(context, checkoutData) {
            return BillingApi.trialCheckout(checkoutData).then(async () => {
                await context.dispatch('team/fetchTeams', null, { root: true });
                const requests = [context.dispatch('fetchCustomer'), context.dispatch('fetchInvoices'), context.dispatch('user/fetchUser', null, { root: true })];
                if (checkoutData.emails.length > 0) requests.push(context.dispatch('team/fetchInvitations', null, { root: true }));
                return Promise.all(requests);
            });
        },
        updateSubscription(context, { subscriptionId, action }) {
            return BillingApi.updateSubscription(subscriptionId, action).then(() => {
                return Promise.all([context.dispatch('user/fetchUser', null, { root: true }), context.dispatch('fetchCustomer')]);
            });
        },
        updateCustomer(context, data) {
            return BillingApi.updateCustomerInfo(data).then((customer) => {
                context.commit('setCustomer', customer);
            });
        }
    }
};
