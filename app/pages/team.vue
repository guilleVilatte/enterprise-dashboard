<template>
    <section id="team" class="section">
        <create-team v-if="dynamicComponent === 'createTeam'"></create-team>
        <my-team v-if="dynamicComponent === 'myTeam'" :route-enter="routeEnter"></my-team>
        <team-basic v-if="dynamicComponent === 'paywallBasicTeam'"></team-basic>
        <team-premium v-if="dynamicComponent === 'paywallPremiumTeam'"></team-premium>
    </section>
</template>

<script>
import { mapState } from 'vuex';

import footer1TeamPaywall from '../../resources/static/images/footer_1_team_paywall.svg';
import footer2Paywall from '../../resources/static/images/footer_2_paywall.svg';
import footer3Paywall from '../../resources/static/images/footer_3_paywall.svg';
import illustrationTeamPaywall from '../../resources/static/images/illustration_team_paywall.png';
import TeamBasic from '../components/paywall/team_basic.vue';
import TeamFaqs from '../components/paywall/team_faqs.vue';
import TeamPremium from '../components/paywall/team_premium.vue';
import CreateTeam from '../components/team/create_team.vue';
import MyTeam from '../components/team/my_team.vue';
import FilterUtils from '../models/filters/filter_utils';
import METRIC_TYPE from '../models/metric_type';

const components = {
    CreateTeam,
    MyTeam,
    TeamBasic,
    TeamPremium
};

// eslint-disable-next-line complexity
function handleUrlChange(vm, to, next) {
    if (vm.dynamicComponent === 'paywallBasicTeam') window.dataLayer.push({ event: 'paywallTeamBasic' });
    else if (vm.dynamicComponent === 'paywallPremiumTeam') window.dataLayer.push({ event: 'paywallTeamPremium' });

    if (!vm.user.permissions(vm.$em.constants.USER_PERMISSIONS.canSeeMyTeam)) {
        next('/report');
    }

    const parsedFilters = FilterUtils.parseUrl(to.query);
    const filtersArray = [parsedFilters.dateFilter, parsedFilters.usersFilter, ...(parsedFilters.advancedFilters || [])];

    if (filtersArray.every(Boolean) && vm.dynamicComponent !== 'paywallBasicTeam') {
        vm.$store.dispatch('filter/changeFilters', {
            page: '/team',
            filters: parsedFilters,
            metrics: METRIC_TYPE.TEAM,
            globalSettings: vm.$store.state.user.user.permissions(vm.$em.constants.USER_PERMISSIONS.canAdvancedFilters)
        });
    } else {
        vm.$store.commit('filter/setPageFilters', { page: '/team', filters: {} });
        vm.$store.commit('filter/resetMetrics', METRIC_TYPE.TEAM);
    }
}

export default {
    name: 'Team',
    components,
    beforeRouteEnter(to, from, next) {
        next((vm) => {
            handleUrlChange(vm, to, next);
            vm.routeEnter = true;
        });
    },
    beforeRouteUpdate(to, from, next) {
        handleUrlChange(this, to, next);
        next();
    },
    data() {
        return {
            paywallIllustration: illustrationTeamPaywall,
            TeamFaqs,
            paywallFooterFeatures: [
                {
                    illustration: footer1TeamPaywall,
                    title: 'Create a Team',
                    body: 'Compare detailed email stats for any Team member with just a few clicks.',
                    knowMoreLink: 'https://emailmeter.com/premium'
                },
                {
                    illustration: footer2Paywall,
                    title: 'Access your email history',
                    body: 'See the last 2 years of your Gmail activity to understand trends and improvements.',
                    knowMoreLink: 'https://emailmeter.com/premium'
                },
                {
                    illustration: footer3Paywall,
                    title: 'Easily download data',
                    body: 'Analyze your data in any format you want from our CSV exports.',
                    knowMoreLink: 'https://emailmeter.com/premium'
                }
            ],
            routeEnter: false
        };
    },
    computed: {
        ...mapState('user', ['user']),
        // eslint-disable-next-line complexity
        dynamicComponent() {
            const team = this.$store.getters['team/firstTeam'];

            if (this.$route.params.section === 'create' || (this.user.isTrial && !team.members.length > 0 && !team.invitations?.length > 0)) {
                return 'createTeam';
            }

            if (team) {
                if (this.user.client.hasActiveSubscription && (team.members.length !== 0 || team.invitations.length !== 0)) {
                    return 'myTeam';
                } else {
                    return 'paywallPremiumTeam';
                }
            } else {
                return 'paywallBasicTeam';
            }
        }
    },
    beforeCreate() {
        this.$store.commit('team/initTeamViewSeen');
    }
};
</script>
