<template>
    <div id="onboarding-batch" class="background-blue p-6 md:p-24 flex">
        <div class="mx-auto my-auto">
            <div class="text-white md:text-center pb-8" :class="{ 'pb-32': !isTeam && !isMobile }">
                <img v-if="!isTeam && !isMobile" class="mb-6" src="../../../resources/static/images/logo_white.svg" alt="Profile image" />
                <p class="text-sm md:text-3xl font-bold">{{ title }}</p>
                <p class="text-xs md:text-xl mx-auto max-w-3xl">{{ subtitle }}</p>
            </div>
            <div v-if="isTeam && !isMobile" class="flex flex-col">
                <div class="bg-gray-300 rounded mx-auto w-2/3">
                    <div class="p-6 border border-solid rounded">
                        <h2 class="title mb-0 is-5">Your team</h2>
                    </div>
                    <div class="p-6 pb-0">
                        <p>You’ll start using Email Meter Teams with the accepted team members shown below. As invitations are accepted, they’ll be added to your team automatically.</p>
                        <invitation-summary :onboarding="true" class="my-4 summary"></invitation-summary>
                    </div>
                    <div class="border-top" :class="validEmailLength ? 'p-6' : 'p-2'">
                        <p v-if="validEmailLength" class="font-bold text-gray-700 text-xs">DID YOU FORGET TO INVITE SOMEONE?</p>
                        <members-input :onboarding="true" :is-batch="true" :add-now="true" :send-now="true"></members-input>
                    </div>
                </div>
                <button v-if="onboardingBatch.progress >= 100" class="button premium p-6 font-bold text-gray-900 mx-auto mt-24" @click="$emit('close-batchload')">
                    See your Email Meter report
                </button>
            </div>
        </div>
        <div
            class="text-center text-white absolute bottom-0 text-xs md:text-sm pr-16"
            :class="onboardingBatch.progress < 100 || !onboardingBatch.isComplete() ? 'w-full mt-24 mb-12 mx-auto' : 'w-full mb-24'"
        >
            <span v-if="onboardingBatch.progress < 100 || !onboardingBatch.isComplete()">
                <p v-if="onboardingBatch.progress < 25" class="font-bold mb-8">Just counting how many emails you've sent…</p>
                <p v-else-if="onboardingBatch.progress < 50" class="font-bold mb-8">Now calculating your average reply time…</p>
                <p v-else-if="onboardingBatch.progress < 75" class="font-bold mb-8">Almost done now, just working out when you're most productive…</p>
                <p v-else class="font-bold mb-8">Adding the finishing touches…</p>
                <progress class="progress is-small" :value="onboardingBatch.progress" max="100">{{ onboardingBatch.progress }}</progress>
            </span>
        </div>
    </div>
</template>

<script>
import { mapGetters, mapState } from 'vuex';

import MembersInput from '../team/add_members_input.vue';
import InvitationSummary from '../team/invitation_summary.vue';
export default {
    name: 'OnboardingBatchLoader',
    components: { MembersInput, InvitationSummary },
    computed: {
        ...mapState('user', ['user']),
        ...mapGetters('batch', ['onboardingBatch']),
        ...mapGetters(['isMobile']),
        ...mapGetters('user', ['isTeam']),
        ...mapGetters('team', { allTeamEmails: 'getMembersAndInvitations' }),
        subtitle() {
            if (this.isTeam && !this.isMobile) return 'You can manage your team and track our progress in the bar below. We’ll also send you an email to let you know when we’re done.';
            return 'Track your progress in the bar below. We’ll also send you an email to let you know when we’re done.';
        },
        title() {
            if (this.isMobile) return 'Please wait, we’re loading your data';
            return 'We’re adding the finishing touches to your report';
        },
        validEmailLength() {
            return this.allTeamEmails?.length < 20;
        }
    },
    watch: {
        onboardingBatch: {
            immediate: true,
            handler() {
                if (!this.isTeam && this.onboardingBatch.progress >= 100 && this.onboardingBatch.isComplete()) this.$emit('close-batchload');
            },
            deep: true
        }
    }
};
</script>

<style scoped lang="scss">
$gray-300: #f3f4f6;
$gray-700: #545a63;
$premium: #ffd41a;
.background-blue {
    background-color: #0a1b3e;
    height: 100%;
}

.bg-gray-300 {
    background-color: $gray-300;
}

.border {
    border-color: #e7eaee;
}

.border-top {
    border-top: solid 1px #e7eaee;
}

.text-gray-700 {
    color: $gray-700;
}

.premium {
    background-color: $premium;
    border: none !important;
}

.summary {
    height: 185px;
}

progress {
    &::-webkit-progress-value {
        background-color: #727aa6 !important;
    }
    &::-webkit-progress-bar {
        background: #39436b !important;
    }
}
</style>
