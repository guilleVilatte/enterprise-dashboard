<template>
    <div id="settings-navigation" class="tabs mb-0" :class="{ 'is-size-8': $store.getters.isMobileOrTablet }">
        <ul>
            <router-link tag="li" to="/settings/general" active-class="is-active">
                <a :class="{ 'option-mobile text-xs': $store.getters.isMobileOrTablet }">Settings</a>
            </router-link>
            <router-link v-if="canSeeTeamManagement" tag="li" to="/settings/team-management" active-class="is-active">
                <a :class="{ 'option-mobile text-xs': $store.getters.isMobileOrTablet }">Team Management</a>
            </router-link>
            <router-link tag="li" to="/settings/benchmarking" active-class="is-active">
                <a :class="{ 'option-mobile text-xs': $store.getters.isMobileOrTablet }">Benchmark Categories</a>
            </router-link>
        </ul>
    </div>
</template>

<script>
export default {
    name: 'SettingsNavigation',
    computed: {
        canSeeTeamManagement() {
            const user = this.$store.state.user.user;
            const team = this.$store.getters['team/firstTeam'];

            if (team) return user.permissions(this.$em.constants.USER_PERMISSIONS.canManageTeams) && (team.members.length !== 0 || team.invitations.length !== 0);
            return false;
        }
    }
};
</script>
<style scoped>
.option-mobile {
    padding-inline: 1rem !important;
}
</style>
