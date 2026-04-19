import TeamApi from '../api/team_api';

export default {
    namespaced: true,
    state: {
        teams: [],
        // used for UUDBS
        seenTeam: false
    },
    getters: {
        firstTeam: (state) => {
            if (state.teams.length > 0) {
                return state.teams[0];
            } else {
                return null;
            }
        },
        getTeamById: (state) => (teamId) => {
            const teamIndex = state.teams.findIndex((t) => t.id === teamId);
            if (teamIndex !== -1) return state.teams[teamIndex];
        },
        getAllTeamMembers: (state) => {
            return state.teams.reduce((acc, team) => acc.concat(team.leader, team.members), []);
        },
        getMembersAndInvitations: (state) => {
            const emailList = [];
            if (state.teams[0]) {
                state.teams[0].members.forEach((m) => emailList.push(m.email));
                state.teams[0].invitations.forEach((m) => emailList.push(m.sentTo));
                return emailList;
            } else return null;
        },
        invitationByEmail: (state) => (email) => {
            const inv = state.teams[0]?.invitations;
            return inv ? inv.filter((invitation) => invitation?.sentTo === email) : [];
        },
        invitations: (state) => {
            return state.teams[0]?.invitations ?? [];
        },
        memberByEmail: (state) => (email) => {
            const members = state.teams[0]?.members;
            return members ? members.filter((member) => member?.email === email) : [];
        }
    },
    mutations: {
        initTeamViewSeen(state) {
            if (localStorage.getItem('seenTeam')) {
                state.seenTeam = true;
            }
        },
        setTeamView(state) {
            localStorage.setItem('seenTeam', true);
            state.seenTeam = true;
        },
        setTeams(state, teams) {
            state.teams = teams;
        },
        setInvitations(state, invitations) {
            state.teams.forEach((t) => {
                if (invitations[t.id]) t.setInvitations(invitations[t.id]);
            });
        },
        updateInvitation(state, { invitation, status }) {
            const teamIndex = state.teams.findIndex((t) => t.id === invitation.teamId);
            if (teamIndex === -1) return;
            state.teams[teamIndex].updateInvitation(invitation.id, status);
        },
        deleteMember(state, { teamId, memberId }) {
            const teamIndex = state.teams.findIndex((t) => t.id === teamId);
            if (teamIndex === -1) return;
            state.teams[teamIndex].deleteMember(memberId);
        },
        deleteInvitation(state, { teamId, invitationId }) {
            const teamIndex = state.teams.findIndex((t) => t.id === teamId);
            if (teamIndex === -1) return;
            state.teams[teamIndex].deleteInvitation(invitationId);
        }
    },
    actions: {
        fetchTeams(context) {
            return TeamApi.getTeams().then((teams) => {
                context.commit('setTeams', teams);
                return teams;
            });
        },
        fetchInvitations(context) {
            return TeamApi.getInvitations(TeamApi.invitationKind.sent).then((invitations) => {
                context.commit('setInvitations', invitations);
            });
        },
        createInvitations(context, { teamId, emails }) {
            return TeamApi.sendInvitations(teamId, emails).then(async () => {
                await context.dispatch('user/fetchUser', null, { root: true });
                await context.dispatch('fetchInvitations');
                context.dispatch('billing/fetchCustomer', null, { root: true });
                context.dispatch('billing/fetchInvoices', null, { root: true });
            });
        },
        updateInvitation(context, { invitation, status }) {
            return TeamApi.updateReceivedInvitation(invitation.id, status).then(() => {
                context.commit('updateInvitation', {
                    invitation,
                    status
                });
            });
        },
        deleteMember(context, { teamId, memberId }) {
            return TeamApi.deleteMember(teamId, memberId).then(() => {
                context.dispatch('fetchTeams').then(() => {
                    context.dispatch('fetchInvitations');
                });
                context.dispatch('billing/fetchCustomer', null, { root: true });
                context.dispatch('billing/fetchInvoices', null, { root: true });
            });
        },
        deleteInvitation(context, { teamId, invitationId }) {
            return TeamApi.deleteInvitation(invitationId).then(() => {
                context.dispatch('billing/fetchCustomer', null, { root: true });
                context.dispatch('billing/fetchInvoices', null, { root: true });
                return context.commit('deleteInvitation', {
                    teamId,
                    invitationId
                });
            });
        },
        teamViewSeen(context) {
            return TeamApi.teamViewSeen().then(() => {
                context.commit('setTeamView');
            });
        }
    }
};
