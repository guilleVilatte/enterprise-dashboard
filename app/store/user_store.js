import OnboardingParser from '../api/parsers/onboarding_parser';
import UserApi from '../api/user_api';

export default {
    namespaced: true,
    state: {
        user: null,
        onboardingProfile: null,
        showMonthly: false
    },
    mutations: {
        setUser(state, user) {
            state.user = user;
        },
        updateConfig(state, config) {
            state.user.config = config;
        },
        setOnboardingProfile(state, config) {
            state.onboardingProfile = config;
        },
        setShowMonthly(state, show) {
            state.showMonthly = show;
        }
    },
    getters: {
        isTeam: (state, commit, rootState) => {
            const hasSubscritpion = state.user.client.hasActiveSubscription;
            const hasTeam = rootState.team.teams[0]?.members.length !== 0 || rootState.team.teams[0]?.invitations.length > 0;
            return hasSubscritpion && hasTeam;
        },
        onboardingProfile(state) {
            return state.onboardingProfile;
        }
    },
    actions: {
        fetchUser(context) {
            return UserApi.info()
                .then(user => {
                    context.commit('setUser', user);
                    context.commit(
                        'filter/setDataSpan',
                        {
                            timestampFrom: user.firstLog,
                            timestampTo: Math.floor(new Date().valueOf() / 1000)
                        },
                        { root: true }
                    );
                    return user;
                })
                .catch(() => {
                    const nextURL = encodeURIComponent(window.location.href);
                    UserApi.redirectTo(`${process.env.ENDPOINT_BACKEND}/login/basic?next=${nextURL}`);

                    return Promise.reject();
                });
        },
        updateUserConfig(context, configData) {
            return UserApi.updateUserConfig(configData).then(config => {
                context.commit('updateConfig', config);
            });
        },
        updateOnboardingProfile(context, configData) {
            return UserApi.updateOnboardingProfile(OnboardingParser.serializeOnboardinProfile(configData)).then(() => {
                context.commit('setOnboardingProfile', configData);
            });
        },
        getOnboardingProfile(context) {
            return UserApi.getOnboardingProfile().then(config => {
                context.commit('setOnboardingProfile', config);
                return config;
            });
        }
    }
};
