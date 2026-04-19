<template>
    <div id="invitations" class="is-transparent text-sm" :class="{ 'box': !onboarding, 'overflow-y-scroll': pendingInvitations.length > 3, 'mb-12': $store.getters.isMobileOrTablet }">
        <h5 v-if="!onboarding" class="title is-5 has-text-weight-normal">Invitations Pending ({{ pendingInvitations.length }})</h5>
        <b v-else class="text-gray-700 text-xs">TEAM MEMBERS ({{ team.invitations.length }})</b>
        <table v-if="pendingInvitations.length > 0" id="invitations-table" class="w-full table-fixed is-transparent table" :class="onboarding ? 'onboarding-table' : 'is-hoverable'">
            <tbody>
                <tr v-for="invitation in pendingInvitations" :key="invitation.id">
                    <td class="is-transparent" :class="{ 'has-text-weight-bold': !onboarding }">{{ invitation.sentTo }}</td>
                    <td>
                        <div class="is-flex">
                            <template v-if="invitation.status === 'P'">
                                <span class="icon">
                                    <i class="em-icon clock has-text-grey-dark"></i>
                                </span>
                                Invitation pending
                            </template>
                            <template v-else-if="invitation.status === 'R'">
                                <span class="icon">
                                    <i class="em-icon error-circle has-text-danger"></i>
                                </span>
                                Invitation declined
                            </template>
                            <template v-else-if="invitation.status === 'A'">
                                <span class="icon">
                                    <i class="em-icon tick-list has-text-green"></i>
                                </span>
                                Invitation Accepted
                            </template>
                        </div>
                    </td>
                    <td class="has-text-right">
                        <a class="button is-transparent has-text-primary" :class="{ 'border-none': onboarding }" @click="resendInvitation(invitation.id)">
                            <span class="icon">
                                <i class="em-icon reload"></i>
                            </span>
                            <span>Resend</span>
                        </a>
                        <a class="button is-transparent has-text-danger" :class="{ 'border-none': onboarding }" @click="cancelInvitation(invitation)">
                            <span class="icon">
                                <i class="em-icon cancel"></i>
                            </span>
                            <span>Delete</span>
                        </a>
                    </td>
                </tr>
            </tbody>
        </table>
        <p v-else>You don't have any Invitations yet.</p>
    </div>
</template>

<script>
import TeamApi from '../../api/team_api';
import { GENERIC_NOTIFICATION_ERROR_MESSAGE } from '../../constants/texts';
import { INVITATION_STATUS } from '../../models/invitation';
import MODALS_ENUM from '../../utils/modals_enum';
export default {
    props: {
        onboarding: {
            type: Boolean,
            default: false
        }
    },
    computed: {
        team() {
            return this.$store.getters['team/firstTeam'];
        },
        pendingInvitations() {
            if (this.onboarding) return this.team.invitations;
            else return this.team.invitations.filter((i) => i.status !== INVITATION_STATUS.accepted);
        }
    },
    methods: {
        resendInvitation(invitationId) {
            TeamApi.resendInvitation(invitationId)
                .then(() => {
                    this.$store.dispatch('team/fetchInvitations');
                    this.$bus.emit(this.$bus.events.notification, {
                        notificationStatus: 'success',
                        text: 'Sent! You’ve resent this message successfully.',
                        hasClose: false
                    });
                })
                .catch(() => {
                    this.$bus.emit(this.$bus.events.notification, {
                        notificationStatus: 'danger',
                        text: GENERIC_NOTIFICATION_ERROR_MESSAGE,
                        timeLapse: 0
                    });
                });
        },
        cancelInvitation(invitation) {
            this.$bus.emit(this.$bus.events.showModal, MODALS_ENUM.teamCancelInvitation, { invitation });
        }
    }
};
</script>

<style lang="scss" scoped>
$gray-700: #545a63;
.invitation-box {
    height: 150px !important;
    &::-webkit-scrollbar {
        display: none;
    }
}

td {
    vertical-align: middle;
}

.border-none {
    border: none !important;
}

.text-gray-700 {
    color: $gray-700;
}

.onboarding-table {
    background: none !important;
}
</style>
