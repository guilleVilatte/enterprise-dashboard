<template>
    <div class="columns is-multiline">
        <div class="column is-full has-text-centered relative">
            <h2 class="title is-3">Let’s create your Team!</h2>
        </div>
        <div class="column is-6 mx-auto">
            <div class="box">
                <p v-if="user.isTrial">
                    Email Meter Teams gives you statistics for multiple inboxes. You can see your Team Members' stats, but they cannot see each others'.
                    <b>Included in your free trial of Email Meter!</b>
                </p>
                <p v-else class="mb-4">
                    Get started by entering the email address of each Team member you’d like to add. Add as many as you like.
                    <b
                        >You’ll be charged <span class="has-text-primary">${{ isYearly ? `${STRIPE_PRICING.yearlyJune2019 * 12}/year` : `${STRIPE_PRICING.monthlyJune2019}/month` }} per user</span></b
                    >.
                </p>
                <add-members-input @list-change="onListChange"></add-members-input>
                <button class="button is-medium is-primary is-fullwidth" :disabled="!isContinueEnabled" @click="showConfirmModal()">Continue</button>
            </div>
        </div>
    </div>
</template>

<script>
import { mapState } from 'vuex';

import addMembersMixin from '../team/mixins/add_members_mixin';

export default {
    mixins: [addMembersMixin],
    computed: {
        ...mapState('user', ['user']),
        isYearly() {
            return this.$store.state.billing.customer.subscription.interval === 'year';
        }
    }
};
</script>
