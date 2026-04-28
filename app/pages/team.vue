<template>
    <section id="team" class="section">
        <create-team v-if="dynamicComponent === 'createTeam'"></create-team>
        <my-team v-if="dynamicComponent === 'myTeam'" :route-enter="routeEnter"></my-team>
        <team-basic v-if="dynamicComponent === 'paywallBasicTeam'"></team-basic>
        <team-premium v-if="dynamicComponent === 'paywallPremiumTeam'"></team-premium>
    </section>
</template>

<script setup>
import { computed, getCurrentInstance, onMounted, ref } from 'vue';
import { onBeforeRouteUpdate, useRoute, useRouter } from 'vue-router';
import { useStore } from 'vuex';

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
const store = useStore();
const route = useRoute();
const router = useRouter();
const instance = getCurrentInstance();
const em = instance?.proxy?.$em;

store.commit('team/initTeamViewSeen');

// eslint-disable-next-line complexity
function handleUrlChange(to) {
    if (dynamicComponent.value === 'paywallBasicTeam') window.dataLayer.push({ event: 'paywallTeamBasic' });
    else if (dynamicComponent.value === 'paywallPremiumTeam') window.dataLayer.push({ event: 'paywallTeamPremium' });

    if (!user.value.permissions(em.constants.USER_PERMISSIONS.canSeeMyTeam)) {
        return '/report';
    }

    const parsedFilters = FilterUtils.parseUrl(to.query);
    const filtersArray = [parsedFilters.dateFilter, parsedFilters.usersFilter, ...(parsedFilters.advancedFilters || [])];

    if (filtersArray.every(Boolean) && dynamicComponent.value !== 'paywallBasicTeam') {
        store.dispatch('filter/changeFilters', {
            page: '/team',
            filters: parsedFilters,
            metrics: METRIC_TYPE.TEAM,
            globalSettings: store.state.user.user.permissions(em.constants.USER_PERMISSIONS.canAdvancedFilters)
        });
    } else {
        store.commit('filter/setPageFilters', { page: '/team', filters: {} });
        store.commit('filter/resetMetrics', METRIC_TYPE.TEAM);
    }

    return true;
}

const paywallIllustration = illustrationTeamPaywall;
const routeEnter = ref(false);
const TeamFaqsRef = TeamFaqs;
const paywallFooterFeatures = [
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
];
void paywallIllustration;
void TeamFaqsRef;
void paywallFooterFeatures;

const user = computed(() => store.state.user.user);
// eslint-disable-next-line complexity
const dynamicComponent = computed(() => {
    const team = store.getters['team/firstTeam'];

    if (route.params.section === 'create' || (user.value.isTrial && !team.members.length > 0 && !team.invitations?.length > 0)) {
        return 'createTeam';
    }

    if (team) {
        if (user.value.client.hasActiveSubscription && (team.members.length !== 0 || team.invitations.length !== 0)) {
            return 'myTeam';
        } else {
            return 'paywallPremiumTeam';
        }
    } else {
        return 'paywallBasicTeam';
    }
});

onMounted(() => {
    const res = handleUrlChange(route);
    if (typeof res === 'string') {
        router.replace(res);
        return;
    }
    routeEnter.value = true;
});

onBeforeRouteUpdate((to) => handleUrlChange(to));
</script>
