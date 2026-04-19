<template>
    <div class="columns is-multiline">
        <div class="column is-full has-text-centered">
            <h2 class="title is-2 is-size-5-mobile mb-2">My Account</h2>
        </div>
        <div v-if="customer !== null" class="column is-full">
            <div class="tile is-ancestor">
                <div class="tile">
                    <div class="tile is-4 is-parent ml-auto">
                        <account-card id="plan" title="Your Plan">
                            <template v-slot:card-content>
                                <div class="flex-1">
                                    <p>{{ planName }}</p>
                                    <template v-if="teamData">
                                        <p v-if="teamData.active">{{ teamData.active }} Team Members</p>
                                        <div v-if="teamData.inactive" class="is-flex">
                                            {{ teamData.inactive }} Removed Team Members
                                            <span class="icon ml-1 has-tooltip-bottom cursor-pointer" :data-tooltip="teamData.tooltipText">
                                                <i class="em-icon info"></i>
                                            </span>
                                        </div>
                                    </template>
                                </div>
                                <p v-if="subscription.cancelAtPeriodEnd" class="ml-auto">Your Pro plan was canceled. This subscription expires at {{ subscriptionPeriodEnd | formatDate }}.</p>
                                <p class="ml-auto has-text-weight-bold total-amount">{{ pricingString(undefined, 2) }}</p>
                                <div v-if="subscription.couponName" class="mt-4">
                                    <p>Active Discount Coupon</p>
                                    <p class="has-text-right has-text-weight-bold">{{ subscription.couponName }}</p>
                                    <p v-if="subscription.couponPercent" class="has-text-right has-text-weight-bold">
                                        {{ subscription.couponPercent }}% off —
                                        <span v-if="subscription.couponDuration"
                                            >{{ subscription.couponDuration }} month{{ subscription.couponDuration === 1 ? '' : 's' }} ({{ couponRemainingMonthsFormatted }} left)</span
                                        >
                                        <span v-else>Forever</span>
                                    </p>
                                </div>
                            </template>
                            <template v-if="!teamData || (teamData && teamData.active === 0 && teamData.inactive === 0)" v-slot:card-footer-item>
                                <router-link v-if="!subscription.id" class="button is-transparent has-text-primary" to="/get-premium/">Reactivate Pro</router-link>
                                <a v-else-if="!subscription.cancelAtPeriodEnd" id="barecancel-trigger" class="button is-transparent has-text-danger" @click="onCancelClicked">Cancel plan</a>
                                <a v-else class="button is-transparent has-text-primary" @click="showReactivatePlan()">Reactivate</a>
                            </template>
                        </account-card>
                    </div>
                    <div v-if="subscription.id && card" class="tile is-4 is-parent">
                        <account-card id="payment-method" title="Payment Method">
                            <template v-slot:card-content>
                                <div class="is-flex">
                                    <img :src="CREDIT_CARD[card.creditCardBrand]" width="30px" height="auto" class="mr-2" alt="Credit card brand" />
                                    <div>
                                        <p>•••• {{ card.creditCardLast4 }}</p>
                                        <p>{{ card.expMonth }}/{{ card.expYear }}</p>
                                    </div>
                                </div>
                            </template>
                            <template v-slot:card-footer-item>
                                <a class="button is-transparent has-text-primary" @click="showEditPaymentMethod">
                                    <span class="icon">
                                        <i class="em-icon edit"></i>
                                    </span>
                                    <span>Edit</span>
                                </a>
                            </template>
                        </account-card>
                    </div>
                    <div v-if="subscription.id" class="tile is-4 is-parent mr-auto">
                        <account-card id="billing-info" title="Billing Information">
                            <template v-slot:card-content>
                                <p>{{ customer.address.name }}</p>
                                <p>{{ customer.email }}</p>
                                <p>{{ customer.address.line1 }}</p>
                                <p v-if="customer.address.city && customer.address.state && customer.address.postalCode">
                                    {{ customer.address.city }}, {{ customer.address.state }} {{ customer.address.postalCode }}
                                </p>
                                <p v-if="customer.address.country">{{ getCountryName(customer.address.country) }}</p>
                            </template>
                            <template v-slot:card-footer-item>
                                <a class="button is-transparent has-text-primary" @click="showEditBillingInfo">
                                    <span class="icon">
                                        <i class="em-icon edit"></i>
                                    </span>
                                    <span>Edit</span>
                                </a>
                            </template>
                        </account-card>
                    </div>
                </div>
            </div>
        </div>
        <div v-else class="is-flex flex-1 items-center justify-center">
            <spinner></spinner>
        </div>
    </div>
</template>

<script>
import countryList from 'country-list';
import dayjs from 'dayjs';
import { mapGetters, mapState } from 'vuex';

import iconAmex from '../../../resources/static/images/icons/americanexpress_card.svg';
import iconMastercard from '../../../resources/static/images/icons/mastercard_card.svg';
import iconVisa from '../../../resources/static/images/icons/visa_card.svg';
import { PRODUCT } from '../../constants/product_types';
import { GENERIC_NOTIFICATION_ERROR_MESSAGE } from '../../constants/texts';
import PAGE_NAMES from '../../router/pages';
import Log from '../../utils/log';
import modalsEnum from '../../utils/modals_enum';
import Spinner from '../base/spinner.vue';
import AccountCard from './account_card.vue';

const CREDIT_CARD = {
    'american express': iconAmex,
    mastercard: iconMastercard,
    visa: iconVisa
};

export default {
    components: {
        AccountCard,
        Spinner
    },
    data() {
        return {
            CREDIT_CARD: CREDIT_CARD
        };
    },
    computed: {
        ...mapState('user', ['user']),
        ...mapState('billing', ['customer']),
        ...mapGetters('billing', ['subscriptionPeriodEnd', 'pricingString']),
        ...mapGetters('team', { firstTeam: 'firstTeam' }),
        ...mapGetters('user', ['isTeam']),
        subscription() {
            return this.customer?.subscription ?? {};
        },
        planName() {
            if (this.isTeam) return this.subscription.planName?.replace('Premium', PRODUCT.team);
            else return this.subscription.planName?.replace('Premium', PRODUCT.premium);
        },
        teamData() {
            if (this.firstTeam) {
                const inactiveTeamMembers = this.firstTeam.members.filter(member => member.expiresAt !== null);
                let tooltipText = null;
                if (inactiveTeamMembers.length !== 0) {
                    const formattedDate = this.$root.$options.filters.formatDate(inactiveTeamMembers[0].expiresAt);
                    tooltipText = `You'll lose access to those accounts from your next billing cycle: ${formattedDate}`;
                }
                return {
                    active: this.firstTeam.members.length - inactiveTeamMembers.length + this.firstTeam.invitations.length,
                    inactive: inactiveTeamMembers.length,
                    tooltipText: tooltipText
                };
            }

            return null;
        },
        card() {
            if (this.customer.source) {
                return {
                    creditCardLast4: this.customer.source.creditCardLast4,
                    expMonth: this.customer.source.expMonth,
                    expYear: this.customer.source.expYear,
                    creditCardBrand: this.customer.source.creditCardBrand.toString().toLowerCase()
                };
            } else if (this.customer.paymentMethod) {
                return {
                    creditCardLast4: this.customer.paymentMethod.card.last4,
                    expMonth: this.customer.paymentMethod.card.exp_month,
                    expYear: this.customer.paymentMethod.card.exp_year,
                    creditCardBrand: this.customer.paymentMethod.card.brand
                };
            }
            return null;
        },
        couponRemainingMonthsFormatted() {
            if (this.subscription.couponEndTime) {
                const endDate = dayjs.utc(this.subscription.couponEndTime * 1000);
                const monthsLeft = endDate.diff(dayjs.utc(), 'month') + 1;
                if (monthsLeft > 1) {
                    return `${monthsLeft} months`;
                } else if (monthsLeft === 1) {
                    const daysLeft = endDate.diff(dayjs.utc(), 'day') + 1;
                    if (daysLeft === 1) {
                        return `${daysLeft} day`;
                    } else {
                        return `${daysLeft} days`;
                    }
                } else return null;
            } else return null;
        }
    },
    mounted() {
        /* eslint-disable camelcase, no-unused-expressions, no-sequences */
        if (window.barecancel && window.barecancel.created) {
            Log.warn('Barecancel snippet included twice.');
        } else {
            window.barecancel = { created: !0 };
            const a = document.createElement('script');
            (a.src = 'https://baremetrics-barecancel.baremetrics.com/js/application.js'), (a.async = !0);
            const b = document.getElementsByTagName('script')[0];
            b.parentNode.insertBefore(a, b),
                (window.barecancel.params = {
                    access_token_id: process.env.BAREMETRICS_KEY,
                    subscription_oids: [this.subscription.id],

                    callback_send: () => {
                        this.cancelPlan();
                    },

                    callback_error(data) {
                        Log.error(new Error('Error while canceling subscription in barecancel.'), { data: data });
                    }
                });
        }
        /* eslint-enable camelcase, no-unused-expressions, no-sequences */
    },
    methods: {
        showReactivatePlan() {
            this.$bus.emit(this.$bus.events.showModal, modalsEnum.reactivatePlan);
        },
        showEditPaymentMethod() {
            this.$bus.emit(this.$bus.events.showModal, modalsEnum.editPaymentMethod);
        },
        showEditBillingInfo() {
            this.$bus.emit(this.$bus.events.showModal, modalsEnum.editBillingInfo);
        },
        getCountryName(abbr) {
            return countryList.getName(abbr);
        },
        async onCancelClicked() {
            await new Promise(res => {
                const beginLoop = new Date();
                let loopId = null;
                loopId = setInterval(() => {
                    if (new Date() - beginLoop > 10000) clearInterval(loopId);
                    const bcEl = document.querySelector('.bm-cancel-modal');
                    if (bcEl) {
                        clearInterval(loopId);
                        res(bcEl);
                    }
                }, 100);
            });
            Array.from(document.querySelectorAll('.bm-cancel-modal input.bm-row-radio')).forEach(el => {
                el.addEventListener('change', () => {
                    if (el.checked) this.onBarecancelRadioSelected(el.parentElement.innerText);
                });
            });
        },
        onBarecancelRadioSelected(optionText) {
            const newText =
                {
                    "It's been useful but it's too expensive":
                        '<p>Hey! We understand that times are hard financially. We\'re here to help. Reach out at <a style="color: #d7ceff" href="mailto:hello@emailmeter.com">hello@emailmeter.com</a> and get a 50% discount.</p>',
                    'It was just a one time project':
                        '<p>No problem. We understand! Maybe a 50% discount would help build a use case? Reach out at <a style="color: #d7ceff" href="mailto:hello@emailmeter.com">hello@emailmeter.com</a> and let\'s talk.</p>',
                    "I'm not getting enough value": "<p>Could you tell us why? Our product team would love to know — We're growing and improving the product every month.</p>",
                    "I'm missing a specific feature (Which one?)": "<p>Could you tell us which feature? Our product team would love to know — We're growing and improving the product every month.</p>",
                    'Other (Can you please explain below?)': "<p>No problem! We're eager to hear from you.</p>"
                }[optionText] ?? 'Why are you canceling your plan?';
            document.querySelector('.bm-modal-callout').innerHTML = newText;
        },
        cancelPlan() {
            const subscriptionId = this.subscription.id;
            this.requestLoading = true;
            this.$store
                .dispatch('billing/updateSubscription', {
                    subscriptionId: subscriptionId,
                    action: 'cancel'
                })
                .then(() => {
                    this.$router.push({
                        name: PAGE_NAMES.cancelled
                    });
                })
                .catch(() => {
                    this.$bus.emit(this.$bus.events.notification, {
                        notificationStatus: 'error',
                        text: GENERIC_NOTIFICATION_ERROR_MESSAGE,
                        timeLapse: 0
                    });
                });
        }
    }
};
</script>

<style lang="scss" scoped>
p {
    margin-bottom: 0;
}
</style>

<style lang="scss">
.bm-modal-callout {
    height: 6rem;
    display: flex;
    align-items: center;
}
</style>
