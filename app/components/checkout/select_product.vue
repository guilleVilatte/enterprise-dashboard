<template>
    <div class="column mx-auto" :class="{ 'large': hideSelect }">
        <div v-if="!hideSelect" class="box">
            <h6 class="title is-6">Who do you want Email Meter for?</h6>
            <div class="columns is-variable is-1 is-multiline is-mobile">
                <div class="column is-half">
                    <div class="plan-box" :class="{ 'active-plan': selectedProduct === PRODUCT.premium }" @click="selectProduct(PRODUCT.premium)">
                        <p>For me</p>
                        <img src="../../../resources/static/images/illustration_individual.svg" />
                    </div>
                </div>
                <div class="column is-half">
                    <div class="plan-box" :class="{ 'active-plan': selectedProduct === PRODUCT.team }" @click="selectProduct(PRODUCT.team)">
                        <p>For me & my Team</p>
                        <img src="../../../resources/static/images/illustration_team.svg" />
                    </div>
                </div>
                <div v-if="selectedProduct === PRODUCT.premium" class="column is-full">
                    <button class="button is-primary is-medium is-fullwidth" @click="$emit('press-continue', PRODUCT.premium, emails)">Continue</button>
                </div>
            </div>
        </div>
        <div v-if="selectedProduct === PRODUCT.team" id="create-team" class="box">
            <h6 class="title is-6">{{ !hideSelect ? 'Create a Team' : 'Your Team' }}</h6>
            <p v-if="!hideSelect" class="mb-6">
                Great, now enter the email address of each Team member you’d like to add. You’ll be charged ${{ toCharge }} per Team member per {{ selectedPlan.noun }}.
            </p>
            <p v-else class="mb-6">
                Keep access to your full Teams dashboard for the following addresses and gain 2 years of past email data for all your team members.<b>You'll be charged $19 per team member per month</b
                >.
            </p>
            <p v-if="hideSelect" class="font-bold text-gray-700 text-xs">DID YOU FORGET TO INVITE SOMEONE?</p>
            <add-members-input :list-top="true" :is-checkout="true" :send-now="true" @list-change="onListChange" @loading="onLoading"></add-members-input>
            <button class="button is-primary is-medium is-fullwidth" :disabled="emails.length === 0 || loading" @click="$emit('press-continue', PRODUCT.team, emails)">Continue</button>
        </div>
    </div>
</template>

<script>
import { mapState } from 'vuex';

import { PRODUCT } from '../../constants/product_types';
import { STRIPE_PLANS, STRIPE_PRICING } from '../../models/billing';
import AddMembersInput from '../team/add_members_input.vue';

export default {
    name: 'SelectProducts',
    components: {
        AddMembersInput
    },
    props: {
        preSelectedProduct: {
            type: String,
            default: null
        },
        selectedPlan: {
            type: Object,
            default: null
        },
        hideSelect: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            selectedProduct: null,
            emails: [],
            PRODUCT,
            STRIPE_PLANS,
            loading: false
        };
    },
    computed: {
        ...mapState('user', ['user']),
        toCharge() {
            let billedMonths = 1;
            if (this.selectedPlan.id === STRIPE_PLANS.yearlyJune2019.id) billedMonths = 12;
            return STRIPE_PRICING[this.selectedPlan.id] * billedMonths;
        }
    },
    beforeMount() {
        this.selectedProduct = this.preSelectedProduct;
        if (this.hideSelect) this.selectProduct(PRODUCT.team);
    },
    methods: {
        selectProduct(product) {
            this.selectedProduct = product;
            this.emails = [];
            this.$emit('select-product', product);
            this.$emit('emails-updated', this.emails);
        },
        onListChange(emails) {
            this.emails = emails;
            this.$emit('emails-updated', emails);
        },
        onLoading(val) {
            this.loading = val;
        }
    }
};
</script>

<style lang="scss" scoped>
@import '../../styles/variables';

.plan-box {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding: 1.5rem;
    border-radius: $radius;
    border: 2px solid $grey-light;

    &:hover {
        cursor: pointer;
    }

    p {
        text-align: center;
        font-weight: $weight-bold;
        color: $grey-darker;
        font-size: $size-8;
    }
}

.active-plan {
    border: 2px solid $primary;

    p {
        color: $primary;
    }
}
</style>
