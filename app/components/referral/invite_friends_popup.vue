<template>
    <div v-if="showInviteFriends" id="invite-friends-widget" class="invite-friends rounded">
        <div class="referral-dropdown-trigger rounded p-2" :class="{ 'rounded-b-none': dropDownActive, 'cursor-pointer': fold }">
            <div class="referral-dropdown-title has-text-white is-size-9 ml-2">
                <p>
                    <b>Invite your friends to see their own Annual Report</b><br />
                    You'll get a free month of Pro by inviting 5 friends
                </p>
            </div>
            <div v-if="fold" class="referral-dropdown-chevron rounded-full">
                <span class="icon is-small is-flex">
                    <i v-if="!dropDownActive" class="em-icon chevron-down has-text-white" aria-hidden="true"></i>
                    <i v-else class="em-icon chevron-up is-flex mx-auto has-text-white" aria-hidden="true"></i>
                </span>
            </div>
        </div>
        <div v-if="customEmail" class="has-background-secondary-200 is-flex">
            <div class="flex-1">
                <input
                    v-model="customEmailInput"
                    class="has-background-secondary-100 rounded-md border-secondary-300 m-3 placeholder-secondary-700 w-4/5"
                    type="text"
                    placeholder="Enter email address"
                />
            </div>
            <animated-button
                class="button invite-button self-center rounded mr-3 pl-4 pr-4 is-small"
                text="Invite"
                :disabled="!enableCustomEmailInviteButton"
                :reset="true"
                @click="inviteCustom"
            ></animated-button>
        </div>
        <div id="dropdown-referral" class="has-background-white" :class="{ 'rounded-b': customEmail, 'rounded': !customEmail }">
            <div v-if="dropDownActive" id="suggestions-box">
                <suggestion
                    v-for="(suggestion, index) in ownSuggestions"
                    :key="suggestion.empty ? 'empty' : suggestion.email"
                    :is-small="true"
                    :empty="suggestion.empty"
                    :name="suggestion.name"
                    :email="suggestion.email"
                    :widget="true"
                    :has-separator="ownSuggestions.length !== index + 1"
                    @send-invitation="sendSuggestedInvitation(suggestion.email, index)"
                    @remove-suggestion="removeSuggestion(index)"
                ></suggestion>
            </div>
        </div>
    </div>
</template>

<script>
import { mapState } from 'vuex';

import AnimatedButton from './invite/animated_button';
import InviteSuggestionMixin from './invite/mixins/referral_invite_suggestions_mixin';
import Suggestion from './invite/suggestion.vue';
import ReferralSendInvitationMixin from './mixins/referral_send_invitation_mixin';

export default {
    name: 'InviteFriendsPopup',
    components: { AnimatedButton, Suggestion },
    mixins: [ReferralSendInvitationMixin, InviteSuggestionMixin],
    props: {
        customEmail: {
            type: Boolean,
            default: false
        },
        fold: {
            type: Boolean,
            default: true
        },
        analyticsEvent: {
            type: String,
            default: null
        },
        campaign: {
            type: String,
            default: undefined
        },
        startsOpen: {
            type: Boolean,
            default: true
        }
    },
    data() {
        return {
            dropDownActive: true,
            customEmailInput: null
        };
    },
    computed: {
        ...mapState('user', ['user']),
        ...mapState('referral', ['suggestions', 'yearly2022suggestions', 'invitations']),
        ownSuggestions() {
            return this.campaign === 'yearly2022' ? this.yearly2022FiveOwnSuggestions : this.fiveOwnSuggestions;
        },
        showInviteFriends() {
            return this.ownSuggestions.length > 0 || this.customEmail;
        },
        enableCustomEmailInviteButton() {
            return this.customEmailInput && /.+@.+\..+/.test(this.customEmailInput);
        }
    },
    beforeMount() {
        this.dropDownActive = this.startsOpen;
    },
    methods: {
        sendSuggestedInvitation(email, index) {
            if (this.analyticsEvent) {
                window.dataLayer.push({
                    event: this.analyticsEvent
                });
            }
            this.sendInvitation(email, undefined, this.campaign);
            this.removeSuggestion(index);
        },
        inviteCustom() {
            setTimeout(() => {
                this.sendInvitation(this.customEmailInput, undefined, this.campaign);
                if (this.analyticsEvent) {
                    window.dataLayer.push({
                        event: this.analyticsEvent
                    });
                }
                this.customEmailInput = null;
            }, 500);
        }
    }
};
</script>

<style lang="scss" scoped>
@import '../../styles/mixins';
@import '../../styles/variables';

$five-invites: #ffd41a;
$square: #39436b;
$circle: #727aa6;
$darkBlue: #0a1b3e;

.summary {
    background-color: $grey-light;
}

.square {
    background-color: $square;
    width: 30px;
    height: 30px;
}
.circle {
    height: 20px;
    width: 20px;
    background-color: $circle;
    border-radius: 50%;

    > p {
        line-height: 20px;
    }
}

.one-invite {
    background-color: $primary-300;
}

.five-invite {
    background-color: $five-invites;
    color: black !important;
}

.invite-friends .referral-dropdown-trigger {
    display: flex;
    border-color: rgb(236, 244, 249);
    background-color: $darkBlue;
    line-height: 1.25;

    .referral-dropdown-title {
        flex-basis: 90%;
    }

    .referral-dropdown-chevron .icon {
        background-color: #ffffff14;
        border-radius: 50%;
    }
}

.border-secondary-300 {
    border: 1px solid $secondary-300;
}

.placeholder-secondary-700::placeholder {
    color: $secondary-700;
}
</style>
