/* eslint-disable max-classes-per-file */

const STRIPE_PLANS = {
    monthlyJune2019: {
        id: 'monthlyJune2019',
        name: 'Monthly June 2019',
        adj: 'monthly',
        noun: 'month'
    },
    yearlyJune2019: {
        id: 'yearlyJune2019',
        name: 'Yearly June 2019',
        adj: 'yearly',
        noun: 'year'
    }
};

const STRIPE_PRODUCTS = {
    basic: 'basic',
    premium: 'premium'
};

const STRIPE_PRICING = {
    monthlyJune2019: 19,
    yearlyJune2019: 15
};

const DEFAULT_STRIPE_PLAN = STRIPE_PLANS.monthlyJune2019.id;

class BillingPlan {
    constructor(data) {
        this.id = data.id;
        this.name = data.name;
    }
}

class BillingInvoice {
    constructor(data) {
        this.date = data.date;
        this.invoiceNumber = data.invoiceNumber;
        this.total = data.total;
        this.description = data.description;
        this.pdf = data.pdf;
    }
}

class BillingSubscription {
    constructor(data) {
        this.id = data.id;
        this.quantity = data.quantity;
        this.planName = data.planName;
        this.amount = data.amount;
        this.interval = data.interval;
        this.cancelAtPeriodEnd = data.cancelAtPeriodEnd;
        this.currentPeriodEnd = data.currentPeriodEnd;
        this.trialEnd = data.trialEnd;
        this.couponName = data.couponName;
        this.couponPercent = data.couponPercent;
        this.couponEndTime = data.couponEndTime;
        this.couponDuration = data.couponDuration;
        this.startOfSubscription = data.startOfSubscription;
    }
}

class BillingShipping {
    constructor(data) {
        this.name = data.name;
        this.line1 = data.line1;
        this.city = data.city;
        this.state = data.state;
        this.postalCode = data.postalCode;
        this.country = data.country;
    }
}

class BillingSource {
    constructor(data) {
        this.creditCardLast4 = data.creditCardLast4;
        this.creditCardBrand = data.creditCardBrand;
        this.expMonth = data.expMonth;
        this.expYear = data.expYear;
    }
}

class BillingCustomer {
    // eslint-disable-next-line max-params
    constructor(email, billingAddress, billingSource, billingSubscription, billingPaymentMethod) {
        this.email = email;
        this.address = billingAddress;
        this.source = billingSource;
        this.subscription = billingSubscription;
        this.paymentMethod = billingPaymentMethod;
    }
}

/* eslint-disable max-params */
class BillingCoupon {
    constructor(id, code, name, percentOff, duration, durationInMonths, billingPlan) {
        this.id = id;
        this.code = code;
        this.name = name;
        this.percentOff = percentOff;
        this.duration = duration;
        this.durationInMonths = durationInMonths;
        this.billingPlan = billingPlan;
    }
}
/* eslint-enable max-params */

export { STRIPE_PLANS, STRIPE_PRODUCTS, STRIPE_PRICING, DEFAULT_STRIPE_PLAN, BillingPlan, BillingInvoice, BillingSubscription, BillingShipping, BillingSource, BillingCustomer, BillingCoupon };

/* eslint-enable max-classes-per-file */
