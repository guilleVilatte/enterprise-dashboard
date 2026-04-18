<template>
    <div>
        <email-list v-if="listTop && !loading" :emails="allTeamEmails && fillEmails ? allTeamEmails : emails" :is-batch="isBatch" :onboarding="onboarding" @remove-email="removeEmail"></email-list>
        <warning v-if="onboarding && showWaringLength"></warning>
        <div v-else>
            <spinner v-if="loading && user.isTrial && isCheckout" class="spinner mx-auto my-5"></spinner>
            <div v-else class="field is-grouped" :class="onboarding ? 'mb-2' : 'mb-5'">
                <div class="control is-expanded">
                    <input
                        ref="input"
                        v-model="inputEmail"
                        type="text"
                        class="input is-medium bg-gray-100 border active-hover"
                        :class="{ 'is-danger bg-error-100 text-red-500': emailError !== '' }"
                        placeholder="Team member email"
                        :disabled="loading"
                        @keydown.enter="addEmail()"
                    />
                    <p v-if="emailError" class="help is-danger mb-1">{{ emailError }}</p>
                </div>
                <div class="control">
                    <button class="button my-auto is-outlined border is-medium text-gray-900 has-text-weight-bold bg-gray-100 hover:text-blue-600" :disabled="loading" @click="addEmail()">
                        <span class="icon">
                            <i class="em-icon user-add"></i>
                        </span>
                        <span class="font-bold">Invite</span>
                    </button>
                </div>
            </div>
        </div>
        <email-list v-if="!listTop && !loading" :emails="allTeamEmails && fillEmails ? allTeamEmails : emails" :is-batch="isBatch" :onboarding="onboarding" @remove-email="removeEmail"></email-list>
    </div>
</template>

<script>
import { mapGetters, mapState } from 'vuex';

import TeamApi from '../../api/team_api';
import Spinner from '../../components/base/spinner';
import MODALS_ENUM from '../../utils/modals_enum';
import utils from '../../utils/utils';
import Warning from '../onboarding/trial/warning.vue';
import EmailList from './email_list';

export default {
    name: 'AddMembersInput',
    components: { EmailList, Spinner, Warning },
    props: {
        onboarding: {
            type: Boolean,
            default: false
        },
        isBatch: {
            type: Boolean,
            default: false
        },
        isCheckout: {
            type: Boolean,
            default: false
        },
        sendNow: {
            type: Boolean,
            default: false
        },
        listTop: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            emailError: '',
            inputEmail: '',
            emails: [],
            loading: false
        };
    },
    computed: {
        ...mapState('user', ['user']),
        ...mapGetters('user', ['isTeam']),
        ...mapGetters('team', { firstTeam: 'firstTeam', allTeamEmails: 'getMembersAndInvitations' }),
        fillEmails() {
            return this.user.isTrial && (this.isCheckout || this.onboarding);
        },
        showWaringLength() {
            return this.emails?.length === 20;
        }
    },
    watch: {
        inputEmail: {
            handler() {
                this.emailError = '';
            }
        },
        allTeamEmails() {
            if (this.fillEmails) this.setEmails();
        },
        loading: {
            handler() {
                this.$emit('loading', this.loading);
            }
        }
    },
    created() {
        if (this.user.isTrial && this.fillEmails) {
            this.setEmails();
        }
    },
    methods: {
        setEmails() {
            this.emails = this.allTeamEmails;
            if (this.emails.length) this.$emit('list-change', this.emails);
        },
        // eslint-disable-next-line complexity
        async addEmail() {
            this.sendAnalytics();
            if (!this.loading) {
                this.loading = true;
                const email = this.inputEmail;
                const isValid = await this.validateInput(email);
                if (isValid) {
                    if (this.user.isTrial && this.sendNow) {
                        this.sendInvitation(email).then(() => {
                            this.loading = false;
                        });
                    }
                    this.emails.push(email);
                    this.inputEmail = '';
                    this.$emit('list-change', this.emails);
                }
                if (!this.user.isTrial || !isValid || !this.sendNow) {
                    this.loading = false;
                    if (this.$refs.input) {
                        this.$nextTick(() => {
                            // eslint-disable-next-line no-unused-expressions
                            this.$refs.input?.focus();
                        });
                    }
                }
            }
        },
        removeEmail(index) {
            if (this.user.isTrial && this.isCheckout) {
                this.deleteEmail(this.emails[index]);
            } else this.emails.splice(index, 1);
            this.$emit('list-change', this.emails);
        },
        async validateInput(email) {
            this.emailError = '';
            if (this.emails.includes(email)) {
                this.emailError = 'Oops, you already added that email address';
                return false;
            } else if (!email) {
                this.emailError = 'Enter an email.';
                return false;
            } else if (!utils.validateEmail(email.toLocaleLowerCase())) {
                this.emailError = 'Oops, looks like this email address is incorrect';
                return false;
            }

            const canInvite = await TeamApi.canInviteEmail(email)
                .then(() => {
                    return true;
                })
                .catch(({ resJSON }) => {
                    this.emailError = resJSON.message;
                    return false;
                });

            return canInvite;
        },
        deleteEmail(email) {
            this.loading = true;
            const invitation = this.$store.getters['team/invitationByEmail'](email)[0];
            const member = this.$store.getters['team/memberByEmail'](email)[0];
            if (invitation) this.$bus.emit(this.$bus.events.showModal, MODALS_ENUM.teamCancelInvitation, { invitation });
            this.loading = false;
            if (member && this.firstTeam) {
                this.$bus.emit(this.$bus.events.showModal, MODALS_ENUM.teamDeleteMember, {
                    teamMember: member,
                    teamId: this.firstTeam.id
                });
            }
        },
        sendInvitation(email) {
            return this.$store
                .dispatch('team/createInvitations', {
                    teamId: this.firstTeam.id,
                    emails: [email]
                })
                .then(() => {
                    this.$store.dispatch('team/fetchInvitations');
                })
                .catch(() => {
                    this.$bus.emit(this.$bus.events.notification, {
                        notificationStatus: 'danger',
                        text: 'Error Sending Invitation',
                        timeLapse: 0
                    });
                });
        },
        sendAnalytics() {
            let event = 'addMemberManagement';
            if (!this.isTeam && this.user.isTrial) event = 'addMemberProTrial';
            if (this.isCheckout) event = 'addMemberCheckout';
            else if (this.onboarding) event = 'addMemberOnboarding';
            else if (this.isBatch) event = 'addMemberBatchLoad';
            window.dataLayer.push({ event: event });
        }
    }
};
</script>

<style lang="scss" scoped>
$sb-100: #ecf5fe;
$gray-300: #e7eaee;
$gray-100: #f9fafb;
$error-100: #fef5f6;
$error-100: #fef5f6;
.border {
    border: 1px solid #e7eaee !important;
}

.bg-gray-100 {
    background-color: $gray-100 !important;
}
.bg-error-100 {
    background-color: $error-100 !important;
}

.spinner {
    width: 2em;
    height: 2em;
}
</style>
