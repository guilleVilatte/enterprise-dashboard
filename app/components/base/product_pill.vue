<template>
    <div>
        <pill :type="pillStyleType" :animated="hasAnimation" @click="setShowPopup(!showPopup)"> {{ pillText }}</pill>
        <div v-if="showPopup" v-click-outside="setShowPopup" class="relative">
            <div class="absolute has-text-white popup">
                <div v-if="pillType === PILL_TYPES.basic">
                    <div class="relative" @click="setShowPopup(false)">
                        <i class="em-icon cancel absolute top-0 right-0 is-size-9 cursor-pointer"></i>
                    </div>
                    <p class="has-text-weight-bold mb-1">EMAIL METER FREE ACCOUNT</p>
                    <p class="my-0 is-size-8 leading-normal">
                        The free version of Email Meter. You’re limited to Monthly and Weekly Reports. To unlock additional metrics, Teams, Advanced Filters, CSV Exports and more, upgrade to Email
                        Meter Pro.
                    </p>
                    <router-link
                        tag="a"
                        :to="{ path: '/get-premium/select-product' }"
                        class="max-w-max mt-8 ml-auto is-size-7 p-0 has-text-weight-bold has-text-white opacity-100 hover:underline hover:text-white border-0 underline"
                        @click.native="ctaClick"
                        >Upgrade to Pro</router-link
                    >
                </div>
                <div v-if="pillType === PILL_TYPES.teamManager || pillType === PILL_TYPES.trialTeam">
                    <div class="relative" @click="setShowPopup(false)">
                        <i class="em-icon cancel absolute top-0 right-0 is-size-9 cursor-pointer"></i>
                    </div>
                    <div class="mb-3">
                        <p class="has-text-weight-bold mb-1">TEAM MANAGER</p>
                        <p class="my-0 is-size-8 leading-normal">{{ teamLeaderText }}</p>
                    </div>
                    <div>
                        <p class="has-text-weight-bold mb-1">TEAM MEMBERS</p>
                        <p class="my-0 is-size-8 leading-normal">{{ teamMembersText }}</p>
                    </div>
                    <div class="max-w-max mt-8 ml-auto has-text-right">
                        <p class="mt-0 mb-1">Want to add or remove members?</p>
                        <router-link
                            tag="a"
                            :to="{ path: '/settings/team-management' }"
                            class="is-size-7 p-0 has-text-weight-bold has-text-white opacity-100 hover:underline hover:text-white border-0 underline"
                            @click.native="ctaClick"
                            >Manage your team</router-link
                        >
                    </div>
                </div>
                <div v-if="pillType === PILL_TYPES.trial">
                    <div class="relative" @click="setShowPopup(false)">
                        <i class="em-icon cancel absolute top-0 right-0 is-size-9 cursor-pointer"></i>
                    </div>
                    <p class="has-text-weight-bold mb-1">PRO USER</p>
                    <p class="has-text-weight-bold mb-1">{{ user.email }}</p>
                </div>
                <div v-if="pillType === PILL_TYPES.trialTeam || pillType === PILL_TYPES.trial" class="my-0 is-size-8 leading-normal bg-secondary-400 p-4 rounded mt-6">
                    You have {{ daysLeft + 1 }} {{ daysLeft > 1 ? 'days' : 'day' }} left in your Free Trial. Contact us to extend your trial period before {{ subscriptionPeriodEnd | formatDate }}, or
                    upgrade to full {{ pillType === PILL_TYPES.trialTeam ? 'TEAMS' : 'PRO' }} now!
                    <span class="flex mt-4">
                        <a tag="button" href="mailto:hello@emailmeter.com" class="button is-small bg-secondary-400 text-white border-white mr-2 rounded font-bold" @click="ctaClick('pillContactUs')">
                            Contact us
                        </a>
                        <router-link tag="a" :to="{ path: '/get-premium/select-product' }" class="button is-small is-premium rounded font-bold text-gray-900" @click.native="ctaClick('trialUpgrade')">
                            Upgrade now</router-link
                        >
                    </span>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import dayjs from 'dayjs';
import ClickOutside from 'vue-click-outside';
import { mapGetters, mapState } from 'vuex';

import Pill from './pill.vue';

/**
 * @enum {string}
 */
const PILL_TYPES = {
    basic: 'basic',
    trial: 'trial',
    trialTeam: 'trialTeam',
    premium: 'premium',
    teamManager: 'teamManager',
    teamMember: 'teamMember'
};

export default {
    name: 'ProductPill',
    directives: { ClickOutside },
    components: { Pill },
    data() {
        return {
            showPopup: false,
            PILL_TYPES
        };
    },
    computed: {
        ...mapState('user', ['user']),
        ...mapGetters('batch', ['onboardingBatch']),
        ...mapGetters(['isMobileOrTablet']),
        ...mapGetters('team', { teamMembers: 'getAllTeamMembers', firstTeam: 'firstTeam' }),
        ...mapGetters('billing', ['daysLeft', 'subscriptionPeriodEnd']),
        isTrial() {
            return this.$store.state.user.user.isTrial;
        },
        isTeamMember() {
            return this.$store.state.user.user.isTeamMember;
        },
        // eslint-disable-next-line complexity
        pillType() {
            const hasTeamMembers = this.$store.state.team?.teams?.[0]?.members?.length > 0;
            const hasTeamInvitations = this.$store.state.team?.teams?.[0]?.invitations?.length > 0;
            const isPremium = this.$store.state.billing.customer?.subscription?.currentPeriodEnd && this.$store.state.billing.customer.subscription.currentPeriodEnd > dayjs.utc().unix();
            const isPremiumReferral = this.$store.state.referral.premiumTimestampEnd && this.$store.state.referral.premiumTimestampEnd > dayjs.utc().unix() * 1000;

            if (this.isTrial && !this.isTeamMember) {
                if (hasTeamMembers || hasTeamInvitations) return PILL_TYPES.trialTeam;
                else return PILL_TYPES.trial;
            } else if (hasTeamMembers || hasTeamInvitations) return PILL_TYPES.teamManager;
            else if (this.isTeamMember) return PILL_TYPES.teamMember;
            else if (isPremium || isPremiumReferral) return PILL_TYPES.premium;
            else return PILL_TYPES.basic;
        },
        isOnboarding() {
            return this.onboardingBatch && !this.onboardingBatch.isComplete();
        },
        hasAnimation() {
            if (this.isOnboarding) return false;
            else if (this.isMobileOrTablet) return false;
            else if (![PILL_TYPES.basic, PILL_TYPES.teamManager, PILL_TYPES.trial, PILL_TYPES.trialTeam].includes(this.pillType)) return false;
            else return true;
        },
        pillStyleType() {
            if ([PILL_TYPES.teamManager, PILL_TYPES.teamMember].includes(this.pillType)) return 'team';
            else return this.pillType;
        },
        pillText() {
            return {
                [PILL_TYPES.basic]: 'FREE',
                [PILL_TYPES.trial]: 'PRO TRIAL',
                [PILL_TYPES.trialTeam]: 'TEAMS TRIAL',
                [PILL_TYPES.premium]: 'PRO',
                [PILL_TYPES.teamManager]: `TEAMS (${this.teamMembers.length})`,
                [PILL_TYPES.teamMember]: `TEAMS`
            }[this.pillType];
        },
        teamMembersText() {
            if (this.pillType === PILL_TYPES.teamManager || this.pillType === PILL_TYPES.trialTeam) return this.teamMembers.map((m) => m.email).join(', ');
            else return null;
        },
        teamLeaderText() {
            if (this.pillType === PILL_TYPES.teamManager || this.pillType === PILL_TYPES.trialTeam) return this.firstTeam.leader.email;
            else return null;
        },
        canExpand() {
            return this.pillType !== PILL_TYPES.teamMember && this.pillType !== PILL_TYPES.premium;
        }
    },
    methods: {
        setShowPopup(val) {
            if (this.isMobileOrTablet || this.isOnboarding) return;
            const newVal = [MouseEvent, PointerEvent].includes(val?.constructor) ? false : val;
            if (this.canExpand) {
                if (newVal) window.dataLayer.push({ event: 'openPillPopup' });
                // Trick to avoid a much more complex logic to avoid v-click-outside issues
                setTimeout(
                    () => {
                        this.showPopup = newVal;
                    },
                    val ? 1 : 0
                );
            }
        },
        ctaClick(event = null) {
            let e = '';
            if (!event) {
                if (this.pillType === PILL_TYPES.basic) e = 'productPillBasicUpgrade';
                else if (this.pillType === PILL_TYPES.teamManager) e = 'productPillTeamManagerManage';
            } else e = event;
            window.dataLayer.push({ event: e });
            this.setShowPopup(false);
        }
    }
};
</script>

<style lang="scss" scoped>
$secondary: #0a1b3e;
$premium: #ffd41a;
$secondary-400: #39436b;
.popup {
    background-color: $secondary;
    width: 446px;
    top: 10px;
    @apply flex flex-col p-6 rounded-md shadow-xl;
}

.bg-secondary-400 {
    background-color: $secondary-400;
}

.is-premium {
    background-color: $premium;
    border: none;
}

.border-white {
    border: solid 1px white;
    :hover {
        border: solid 1px white !important;
        background-color: white !important;
    }
}
</style>
