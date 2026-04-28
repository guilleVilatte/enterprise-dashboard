<template>
    <div class="is-flex flex-col flex-1">
        <section v-if="Object.keys(invitations).length > 0" class="section">
            <div class="columns is-multiline">
                <referral-header
                    :is-premium-referral="isPremiumReferral"
                    :premium-referral-remaining-seconds="premiumReferralRemainingSeconds"
                    :invitations="invitations"
                    :purchases="purchases"
                    :premium-just-ended="premiumJustEnded"
                    :activate-button-enabled="activateButtonEnabled"
                    @activate-premium="activatePremium"
                ></referral-header>
                <referral-invite :suggestions="suggestions" :short-id="user.shortId" @send-invitation="sendInvitation"></referral-invite>
                <referral-features v-if="!isPremiumReferral && !premiumJustEnded"></referral-features>
                <referral-tutorial></referral-tutorial>
            </div>
        </section>
        <div v-else class="is-flex flex-1 items-center justify-center">
            <spinner></spinner>
        </div>
    </div>
</template>

<script setup>
import { computed, getCurrentInstance, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useStore } from 'vuex';

import ReferralApi from '../api/referral_api';
import spinner from '../components/base/spinner.vue';
import ReferralHeader from '../components/referral/header/header.vue';
import ReferralInvite from '../components/referral/invite/invite.vue';
import ReferralFeatures from '../components/referral/referral_features.vue';
import ReferralTutorial from '../components/referral/referral_tutorial.vue';
import PAGE_NAMES from '../router/pages';
import Log from '../utils/log';

const store = useStore();
const router = useRouter();
const instance = getCurrentInstance();
const em = instance?.proxy?.$em;
const waffle = instance?.proxy?.$waffle;
const bus = instance?.proxy?.$bus;

const activateButtonEnabled = ref(true);
const user = computed(() => store.state.user.user);
const premiumJustEnded = computed(() => store.state.referral.premiumJustEnded);
const invitations = computed(() => store.state.referral.invitations);
const purchases = computed(() => store.state.referral.purchases);
const suggestions = computed(() => store.state.referral.suggestions);
const isPremiumReferral = computed(() => store.getters['referral/isPremiumReferral']);
const premiumReferralRemainingSeconds = computed(() => store.getters['referral/premiumReferralRemainingSeconds']);

function sendInvitation(email, cb, campaign) {
    ReferralApi.createInvitation(email, campaign)
        .then(() => {
            bus.emit(bus.events.notification, {
                notificationStatus: 'success',
                text: `Invitation sent successfully to ${email}`,
                hasClose: false
            });
            if (cb) cb(true);
        })
        .catch((err) => {
            let notificationText = `Error sending invitation to ${email}`;
            if (err.sentTo) notificationText = err.sentTo[0];
            bus.emit(bus.events.notification, {
                notificationStatus: 'danger',
                text: notificationText,
                hasClose: false
            });
            Log.error(new Error('Error while inviting (referral program)'), { ...err.debug });
            if (cb) cb(false);
        });
}

function activatePremium() {
    activateButtonEnabled.value = false;
    ReferralApi.redeemPremium()
        .then(() => {
            store.dispatch('user/fetchUser').then(() => {
                const canReferralProgram = user.value.permissions(em.constants.USER_PERMISSIONS.canReferralProgram);
                if (!canReferralProgram) router.push({ name: PAGE_NAMES.report });
            });
            store.dispatch('referral/fetchStatus');
            activateButtonEnabled.value = true;
        })
        .catch(({ debug }) => {
            bus.emit(bus.events.notification, {
                notificationStatus: 'danger',
                text: 'There was an error activating your Pro'
            });
            Log.error(new Error('Unable to activate Pro (referral program)'), { ...debug });
            activateButtonEnabled.value = true;
        });
}

onMounted(() => {
    const canReferral = user.value.permissions(em.constants.USER_PERMISSIONS.canReferralProgram) && waffle.switch_is_active('referral_program');
    if (!canReferral) {
        router.replace('/');
        return;
    }
    bus.on(bus.events.resendReferralEmail, sendInvitation);
});

onBeforeUnmount(() => {
    bus.off(bus.events.resendReferralEmail, sendInvitation);
});
</script>
