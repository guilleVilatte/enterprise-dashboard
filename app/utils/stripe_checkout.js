import BillingApi from '../api/billing_api';

const stripe = new Promise((res, reg) => {
    function handler(counter = 0) {
        if (window.Stripe) {
            res(Stripe(process.env.STRIPE_KEY)); // eslint-disable-line
            window.removeEventListener('load', handler);
        } else if (counter > 3) {
            reg('Could not load Stripe');
        } else {
            const stripeScript = document.querySelector('#stripe-script');
            if (stripeScript) {
                stripeScript.remove();
            }
            const script = document.createElement('script');
            script.src = 'http://localhost:12345/stripe-script';
            script.id = 'stripe-script';
            document.head.append(script);
            document.querySelector('#stripe-script').addEventListener('load', () => setTimeout(() => handler(counter + 1), 2000));
        }
    }
    window.addEventListener('load', handler);
});

export function stripeElements() {
    return stripe.then((s) => s.elements({ locale: 'en' }));
}

class StripeError {
    constructor(message) {
        this.message = message;
    }
}
export class StripeConfirmError extends StripeError {}
export class StripeUpdateError extends StripeError {}

function getClientSecret({ isSetup, isLegacyMethod }) {
    let preCheckoutProm;
    if (isSetup) {
        if (!isLegacyMethod) {
            preCheckoutProm = BillingApi.preCheckoutSetup();
        }
    } else {
        preCheckoutProm = BillingApi.preCheckoutSetup();
    }
    if (preCheckoutProm) {
        return preCheckoutProm.then((res) => res.client_secret);
    } else return null;
}

function getPaymentMethodId({ isSetup, isLegacyMethod, clientSecret }, { cardElement, name }) {
    // eslint-disable-next-line no-async-promise-executor
    return new Promise(async (res, rej) => {
        const confirmData = {
            'payment_method': {
                card: cardElement,
                'billing_details': { name }
            }
        };
        if (isSetup) {
            if (isLegacyMethod) {
                (await stripe).createToken(cardElement, { name }).then((response) => {
                    if (response.error) rej(new StripeConfirmError(response.error.message));
                    else res(response.token.id);
                });
            } else {
                return (await stripe).confirmCardSetup(clientSecret, confirmData).then((response) => {
                    if (response.error) rej(new StripeConfirmError(response.error.message));
                    else res(response.setupIntent.payment_method);
                });
            }
        } else {
            return (await stripe).confirmCardSetup(clientSecret, confirmData).then((response) => {
                if (response.error) rej(new StripeConfirmError(response.error.message));
                else res(response.setupIntent.id);
            });
        }
    });
}

function replacePaymentMethod({ isSetup, isLegacyMethod, paymentMethodId }, { store, planId, promotionCode, emails }, trial) {
    function wrap(e) {
        throw new StripeUpdateError(e);
    }

    if (isSetup) {
        if (isLegacyMethod) {
            const cardData = { source: paymentMethodId };

            return store
                .dispatch('billing/updateCustomer', cardData)
                .then(() => store.dispatch('billing/fetchCustomer'))
                .catch(wrap);
        } else {
            return BillingApi.createPaymentMethod(paymentMethodId)
                .then(() => store.dispatch('billing/fetchCustomer'))
                .catch(wrap);
        }
    } else {
        const checkoutData = {
            'plan_id': planId,
            'setup_intent_id': paymentMethodId,
            emails
        };
        if (promotionCode) checkoutData.promotion_code = promotionCode; // eslint-disable-line camelcase
        if (trial) {
            return store
                .dispatch('billing/trialCheckout', checkoutData)
                .then(() => store.dispatch('batch/fetchBatches'))
                .catch(wrap);
        } else {
            return store
                .dispatch('billing/checkout', checkoutData)
                .then(() => store.dispatch('batch/fetchBatches'))
                .catch(wrap);
        }
    }
}

export async function paymentFlow({ store, cardElement, name, planId, promotionCode, emails, trial = false }) {
    const isSetup = !planId; // Is editing payment method / doesnt have planId / will not be charged at this time
    const isLegacyMethod = !store.state.billing.customer?.paymentMethod && store.state.billing.customer?.source;

    const clientSecret = await getClientSecret({ isSetup, isLegacyMethod }, { planId });
    const paymentMethodId = await getPaymentMethodId({ isSetup, isLegacyMethod, clientSecret }, { cardElement, name });
    return replacePaymentMethod({ isSetup, isLegacyMethod, paymentMethodId }, { store, planId, promotionCode, emails }, trial);
}
