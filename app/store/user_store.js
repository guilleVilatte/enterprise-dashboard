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
            if (!state.user?.client) return false;
            const hasSubscritpion = state.user.client.hasActiveSubscription;
            const t0 = rootState.team.teams[0];
            const membersLen = t0?.members?.length ?? 0;
            const invitationsLen = t0?.invitations?.length ?? 0;
            const hasTeam = membersLen > 0 || invitationsLen > 0;
            return Boolean(hasSubscritpion && hasTeam);
        },
        onboardingProfile(state) {
            return state.onboardingProfile;
        }
    },
    actions: {
        fetchUser(context) {
            return UserApi.info()
                .then((user) => {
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
                .catch((err) => {
                    const hadResponse = Boolean(err?.debug?.responseInfo);
                    const status = err?.debug?.responseInfo?.status ?? null;
                    const isAuthFailure = status === 401 || status === 403;
                    const isNetworkFailure = !hadResponse && (err instanceof TypeError || err?.name === 'TypeError');

                    if (import.meta.env.DEV && isNetworkFailure) {
                        return Promise.reject({ __tag: 'DEV_BACKEND_UNREACHABLE' });
                    }

                    if (isAuthFailure) {
                        return Promise.reject({ __tag: 'AUTH_REQUIRED', status });
                    }

                    return Promise.reject({ __tag: 'USER_FETCH_FAILED', status, cause: err });
                });
        },
        updateUserConfig(context, configData) {
            return UserApi.updateUserConfig(configData).then((config) => {
                context.commit('updateConfig', config);
            });
        },
        updateOnboardingProfile(context, configData) {
            return UserApi.updateOnboardingProfile(OnboardingParser.serializeOnboardinProfile(configData)).then(() => {
                context.commit('setOnboardingProfile', configData);
            });
        },
        getOnboardingProfile(context) {
            return UserApi.getOnboardingProfile().then((config) => {
                context.commit('setOnboardingProfile', config);
                return config;
            });
        }
    }
};
