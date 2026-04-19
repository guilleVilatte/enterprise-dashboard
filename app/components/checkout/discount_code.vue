<template>
    <div id="discount-code" class="column mx-auto">
        <div class="box has-background-green has-text-white" :class="{ 'has-background-red': canApplyError }">
            <transition name="fade">
                <img v-if="applied && !couponError" src="../../../resources/static/images/discount_codes_stars_bg.svg" />
            </transition>
            <div class="columns is-mobile">
                <div class="column p-2 is-flex items-center">Discount Code</div>
                <div class="column p-2 is-flex items-center justify-end">
                    <input v-model="internalDiscountCode" type="text" placeholder="PROMOCODE" class="input has-text-centered" @input="applied = false" @keyup.enter="applyDiscount" />
                </div>
                <div class="column p-2 is-flex items-center justify-end is-narrow" style="width: 130px">
                    <button v-if="!applied || couponError" class="button is-white is-outlined is-rounded" :disabled="canApplyError" @click="applyDiscount">Apply</button>
                    <button v-else class="button is-white is-outlined is-rounded is-flex items-center justify-center">
                        <span class="icon mr-2 has-background-white">
                            <i class="em-icon tick-list has-text-green"></i>
                        </span>
                        <span>Applied</span>
                    </button>
                </div>
            </div>
        </div>
        <p v-if="couponError" class="help is-danger has-text-centered max-w-md mx-auto">{{ couponError }}</p>
        <p v-if="canApplyError" class="help is-danger has-text-centered max-w-md mx-auto">
            This code is not valid for {{ capitalize(billingPlan.adj) }} billing, please <a class="underline" @click="setDefaultPlan">click here to switch </a
            >{{ couponPaymentPlan.adj ? `to ${capitalize(couponPaymentPlan.adj)} billing` : '' }} and try again.
        </p>
    </div>
</template>

<script>
import { mapGetters } from 'vuex';

import BillingApi from '../../api/billing_api';
import { STRIPE_PLANS } from '../../models/billing';

export default {
    name: 'DiscountCode',
    props: {
        discountCode: {
            type: String,
            default: ''
        },
        billingPlan: {
            type: Object,
            default: null
        }
    },
    data() {
        return {
            internalDiscountCode: '',
            couponError: '',
            applied: false,
            appliedCoupon: null,
            canApplyError: null
        };
    },
    computed: {
        ...mapGetters('billing', ['planByName', 'planById']),
        couponPaymentPlan() {
            if (!this.appliedCoupon?.billingPlan) return null;
            const plan = this.planById(this.appliedCoupon.billingPlan);
            const planName = Object.keys(STRIPE_PLANS).find((p) => {
                return STRIPE_PLANS[p].name === plan.name;
            });
            return STRIPE_PLANS[planName];
        }
    },
    watch: {
        discountCode: {
            immediate: true,
            handler(val) {
                this.internalDiscountCode = val;
                this.fetchCouponInfo();
            }
        },
        billingPlan(newPlan) {
            if (this.appliedCoupon.billingPlan) {
                const canApply = this.checkPlans(this.appliedCoupon?.billingPlan, newPlan);
                if (!canApply && this.applied) {
                    this.applied = false;
                    this.$emit('applied-coupon', {});
                    this.canApplyError = true;
                } else {
                    this.canApplyError = false;
                }
            }
        }
    },
    methods: {
        fetchCouponInfo() {
            if (!this.internalDiscountCode) return Promise.resolve();

            return BillingApi.getCoupon(this.internalDiscountCode)
                .then((coupon) => {
                    this.appliedCoupon = Object.assign({}, this.appliedCoupon, coupon);
                    if (this.appliedCoupon.billingPlan) {
                        this.setDefaultPlan();
                        this.applyCurrentCoupon();
                    }
                })
                .catch(() => {
                    this.appliedCoupon = null;
                });
        },
        applyDiscount() {
            const savedApiCoupon = this.appliedCoupon ? this.appliedCoupon.code : null;
            const isUpdatedInput = savedApiCoupon !== this.internalDiscountCode;
            const isCouponNotFetched = this.appliedCoupon === null && this.internalDiscountCode !== '';
            new Promise((res) => {
                if (isUpdatedInput || isCouponNotFetched) {
                    this.fetchCouponInfo().then(res);
                } else res();
            }).then(() => this.checkAndApplyPromotion());
        },
        checkAndApplyPromotion() {
            this.couponError = '';
            if (this.appliedCoupon) {
                let canApply = true;
                if (this.appliedCoupon.billingPlan) {
                    canApply = this.checkPlans(this.appliedCoupon.billingPlan, this.billingPlan);
                }
                if (canApply) {
                    this.applyCurrentCoupon();
                } else {
                    this.canApplyError = true;
                }
            } else {
                this.$emit('applied-coupon', {});
                this.couponError = 'Coupon not found.';
                this.applied = false;
            }
        },
        checkPlans(couponPlan, billingPlan) {
            const planId = this.planByName(billingPlan.name)?.id;
            if (planId === couponPlan) return true;
            else return false;
        },
        capitalize(str) {
            return str[0].toUpperCase() + str.slice(1, str.length);
        },
        setDefaultPlan() {
            this.canApplyError = false;
            if (this.couponPaymentPlan) this.$emit('set-payment-plan', this.couponPaymentPlan);
        },
        applyCurrentCoupon() {
            this.$emit('applied-coupon', this.appliedCoupon);
            this.applied = true;
        }
    }
};
</script>

<style lang="scss" scoped>
$danger: #e03e4e;
.box {
    position: relative;

    img {
        position: absolute;
        top: 0.5rem;
        left: 0.5rem;
    }

    .input {
        background-color: rgba(227, 231, 238, 0.5);
        color: #fff;
    }

    .button > span.icon {
        height: 2.25rem;
        width: 2.25rem;
        border-radius: 50%;
        margin-left: -1.1rem !important;
    }
}

.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.5s;
}
.fade-enter, .fade-leave-to /* .fade-leave-active below version 2.1.8 */ {
    opacity: 0;
}

.has-background-red {
    background: $danger !important;
}

.underline {
    color: $danger !important;
}
</style>
