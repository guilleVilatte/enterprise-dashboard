<template>
    <div class="is-flex flex-1 flex-col is-relative" :class="{ 'padding-500px': !isMobileOrTablet && Boolean(productName) && STEP[$route.params.step] !== 4 }">
        <div v-if="errorMessage" id="checkout-error" class="section has-background-danger has-text-white">
            <h5 class="title has-text-white is-5">Oops! Something went wrong with the payment</h5>
            <p class="is-marginless has-text-white">
                We had an issue with your card and you weren't charged. (Reason: {{ errorMessage }}). You can try again with a different card, or contact us if the problem continues.
            </p>
        </div>
        <section v-if="STEP[$route.params.step] !== 4" id="checkout" class="section">
            <div class="columns flex-col">
                <div class="column mx-auto has-text-centered">
                    <h4 v-if="!isTeamTrial" class="title is-4 is-size-5-mobile">Let's make you a {{ productName ? productName : 'Pro' }} user!</h4>
                    <h4 v-else class="title is-4 is-size-5-mobile">Your team is ready to upgrade!</h4>
                </div>
                <div class="column mx-auto">
                    <div v-if="!isMobileOrTablet" class="steps">
                        <router-link
                            :to="{ name: 'get-premium', params: { step: 'select-product' } }"
                            class="step-one"
                            :class="{ 'step-complete': STEP[$route.params.step] > 1, 'step-active': STEP[$route.params.step] === 1 }"
                        >
                            {{ isTeamTrial ? 'Confirm Your Team' : 'Select a product' }}
                        </router-link>
                        <router-link :to="{ name: 'get-premium', params: { step: 'pay' } }" class="step-two" :class="{ 'step-active': STEP[$route.params.step] === 3 }">Pay</router-link>
                        <!-- This one is hacky since we don't have 3 steps in desktop devices -->
                    </div>
                    <div v-else class="steps">
                        <router-link
                            :to="{ name: 'get-premium', params: { step: 'select-product' } }"
                            class="step-one"
                            :class="{ 'step-complete': STEP[$route.params.step] > 1, 'step-active': STEP[$route.params.step] === 1 }"
                        >
                            {{ isTeamTrial ? 'Confirm Your Team' : 'Select a product' }}
                        </router-link>
                        <router-link
                            :to="{ name: 'get-premium', params: { step: 'confirm' } }"
                            class="step-two"
                            :class="{ 'step-complete': STEP[$route.params.step] > 2, 'step-active': STEP[$route.params.step] === 2 }"
                        >
                            Confirm
                        </router-link>
                        <router-link :to="{ name: 'get-premium', params: { step: 'pay' } }" class="step-three" :class="{ 'step-active': STEP[$route.params.step] === 3 }">Pay</router-link>
                    </div>
                </div>
                <discount-code v-if="showDiscountCode" :discount-code="discountCode" :billing-plan="currentPlan" @applied-coupon="applyDiscount" @set-payment-plan="setDefaultPayment"></discount-code>
                <keep-alive>
                    <select-product
                        v-if="STEP[$route.params.step] === 1"
                        :pre-selected-product="productName"
                        :selected-plan="currentPlan"
                        :hide-select="isTeamTrial"
                        @select-product="onProductSelect"
                        @emails-updated="onEmailsUpdate"
                        @press-continue="onPressContinue"
                    ></select-product>
                    <div v-else-if="isMobileOrTablet && STEP[$route.params.step] === 2 && Boolean(productName)" class="column mx-auto">
                        <checkout-cart
                            :product-name="productName"
                            :is-team-trial="isTeamTrial"
                            :emails="emails.length"
                            :coupon="coupon"
                            :coupon-default-plan="couponDefaultPlan"
                            @billing-kind="onBillingPlan"
                        ></checkout-cart>
                    </div>
                    <stripe-card v-else-if="STEP[$route.params.step] === 3" :plan="currentPlan.name" :emails="emails" :coupon="coupon" @error="errorMessage = $event"></stripe-card>
                </keep-alive>
                <div class="column mx-auto">
                    <div class="is-flex justify-center has-text-grey-dark">
                        <p class="is-size-8 is-flex align-center">
                            <i class="em-icon email is-size-7 mr-2 my-auto"></i>
                            <a href="mailto:hello@emailmeter.com" class="has-text-grey-dark underline">hello@emailmeter.com</a>
                        </p>
                    </div>
                </div>
            </div>
            <checkout-cart
                v-if="!isMobileOrTablet && Boolean(productName)"
                :is-team-trial="isTeamTrial"
                :product-name="productName"
                :emails="emails.length"
                :coupon="coupon"
                :default-payment="defaultPaymentPlan"
                @billing-kind="onBillingPlan"
            ></checkout-cart>
        </section>
        <div v-if="!isMobileOrTablet">
            <testimonials-carousel v-if="STEP[$route.params.step] !== 3"></testimonials-carousel>
            <div v-if="STEP[$route.params.step] === 3" class="flex justify-center mb-24">
                <img src="../../resources/static/images/brands/trust_companies.svg" />
            </div>
        </div>
    </div>
</template>

<script setup>
import { computed, getCurrentInstance, onBeforeMount, ref, watch } from 'vue';
import { onBeforeRouteUpdate, useRoute, useRouter } from 'vue-router';
import { useStore } from 'vuex';

import TestimonialsCarousel from '../components/base/testimonials_carousel';
import CheckoutCart from '../components/checkout/checkout_cart.vue';
import DiscountCode from '../components/checkout/discount_code.vue';
import SelectProduct from '../components/checkout/select_product.vue';
import StripeCard from '../components/checkout/stripe_card.vue';
import { DEFAULT_STRIPE_PLAN, STRIPE_PLANS } from '../models/billing';
import PAGE_NAMES from '../router/pages';

const STEP = {
    'select-product': 1,
    confirm: 2,
    pay: 3
};

/* eslint-disable complexity */
const store = useStore();
const route = useRoute();
const router = useRouter();
const instance = getCurrentInstance();
const waffle = instance?.proxy?.$waffle;

const currentStep = ref(2);
const currentPlan = ref(STRIPE_PLANS[DEFAULT_STRIPE_PLAN]);
const productName = ref(null);
const emails = ref([]);
const errorMessage = ref('');
const discountCode = ref('');
const couponError = ref('');
const coupon = ref({});
const couponDefaultPlan = ref(null);
const defaultPaymentPlan = ref(null);

const user = computed(() => store.state.user.user);
const isMobileOrTablet = computed(() => store.getters.isMobileOrTablet);
const isTeam = computed(() => store.getters['user/isTeam']);
const isTeamTrial = computed(() => user.value.isTrial && isTeam.value);
const showDiscountCode = computed(() => {
    if (waffle.switch_is_active('always_show_discount_code')) return true;
    else return discountCode.value;
});

function handleUrlChange(to) {
    discountCode.value = to.query.discountCode || discountCode.value;
    const currentUser = store.state.user.user;
    if (currentUser.isTrial) {
        return true;
    } else if (currentUser.client.hasActiveSubscription) {
        return { name: PAGE_NAMES.account };
    } else if (currentUser.isTeamMember) {
        return { name: PAGE_NAMES.report };
    } else if ((STEP[to.params.step] > 1 && !productName.value) || (STEP[to.params.step] > 1 && productName.value === 'Team' && emails.value.length === 0)) {
        return {
            name: to.name,
            params: {
                step: 'select-product'
            }
        };
    } else {
        return true;
    }
}
/* eslint-enable complexity */

watch(
    couponDefaultPlan,
    (val) => {
        if (val) defaultPaymentPlan.value = Object.assign({}, couponDefaultPlan.value, val);
    },
    { immediate: true }
);

onBeforeMount(() => {
    if (route.query.kind === 'team' || isTeamTrial.value) productName.value = 'Team';
    else productName.value = 'Pro';

    const result = handleUrlChange(route);
    if (result !== true) router.replace(result);
});

onBeforeRouteUpdate((to) => handleUrlChange(to));

function onProductSelect(product) {
    productName.value = product;
}

function onEmailsUpdate(nextEmails) {
    emails.value = nextEmails.slice(0);
}

function onPressContinue() {
    window.dataLayer.push({
        event: 'checkoutSelectProduct',
        eventMetadata: { tier: productName.value }
    });
    if (isMobileOrTablet.value) {
        router.push({
            name: route.name,
            params: {
                step: 'confirm'
            }
        });
    } else {
        router.push({
            name: route.name,
            params: {
                step: 'pay'
            }
        });
    }
}

function onBillingPlan(plan) {
    currentPlan.value = plan;
}

function applyDiscount(nextCoupon) {
    coupon.value = nextCoupon;
}

function setDefaultPayment(val) {
    if (val) couponDefaultPlan.value = Object.assign({}, couponDefaultPlan.value, val);
}

void currentStep.value;
void couponError.value;
void PAGE_NAMES;
void DiscountCode;
</script>

<style lang="scss" scoped>
@import '../styles/variables';
@import '../styles/mixins';

#checkout {
    & > .columns {
        & > .column {
            max-width: 524px;
            width: 100%;
        }

        & > .column.large {
            max-width: 600px;
            width: 100%;
        }
    }
}

.padding-500px {
    padding-right: 500px;
}

%step-dot {
    color: $white;
    width: 1.5rem;
    height: 1.5rem;
    border-radius: 50%;
    display: inline-flex;
    justify-content: center;
    align-items: center;
    margin-right: 1rem;
}

.steps {
    font-size: $size-8;
    display: flex;
    justify-content: center;
    color: $grey;

    a {
        display: inline-flex;
        align-items: center;
        color: $grey;
    }

    > :not(:last-child) {
        margin-right: 2.5rem;
    }

    .step-active {
        color: $primary;

        &::before {
            background-color: $primary;
            @extend %step-dot;
        }
    }

    .step-complete {
        color: $text;

        &::before {
            content: '\f129';
            font-family: 'em-icons';
            background-color: $primary;
            @extend %step-dot;
        }
    }

    $step-labels: (
        'one': '1',
        'two': '2',
        'three': '3'
    );
    @each $step-name, $step-content in $step-labels {
        .step-#{$step-name} {
            &::before {
                @extend %step-dot;
            }
        }

        .step-#{$step-name}:not(.step-complete) {
            &::before {
                content: '#{$step-content}';
            }
        }

        .step-#{$step-name}:not(.step-active):not(.step-complete) {
            cursor: default;
            &::before {
                background-color: $grey;
            }
        }
    }
}
</style>
