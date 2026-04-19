<template>
    <div id="emailmeter-app" :class="[scrollLocked ? 'overflow-hidden fixed h-screen w-full' : '']">
        <div v-if="devBackendUnreachable" class="container px-4 py-8 max-w-xl mx-auto">
            <div class="notification is-warning content">
                <p class="has-text-weight-semibold mb-2">Cannot reach the API</p>
                <p class="mb-3">The frontend is running, but the API did not respond ({{ backendUrlDisplay }}). The app loads <code>user_info</code> on startup.</p>
                <p class="mb-2">Start the dummy API on port <strong>8022</strong> (repo root or <code>emailmeter-v3</code>):</p>
                <pre class="p-3 has-background-white-ter is-size-7">npm run start-dummy-api</pre>
                <p class="mt-3 is-size-7 has-text-grey">
                    With an empty <code>ENDPOINT_BACKEND</code>, Vite proxies <code>/api</code> and <code>/bqi</code> to <code>localhost:8022</code>. To call a remote backend instead, set full URLs in
                    <code>.env.development</code> and reload.
                </p>
            </div>
        </div>
        <div v-else-if="pageLoaded" id="page" class="is-flex flex-1 flex-col" :class="{ 'has-top-bar': showTopBar && !hideTopBar }">
            <top-bar-notifications v-if="showTopBar" @top-bar-scroll="hideTopBar = $event"></top-bar-notifications>
            <em-header :batch-load="showBatchLoad"></em-header>
            <onboarding v-if="showUserOnboarding || showBatchLoad" @form-dismissed="onOnboardingFormDismiss" @batch-dismissed="onOnboardingDismiss"></onboarding>
            <div v-else>
                <main-menu v-if="$route.name !== PAGE_NAMES.getPremium" class="z-50"></main-menu>
                <div class="main-container z-0" :class="{ 'ml-0': $route.name === PAGE_NAMES.getPremium, 'has-top-bar': showTopBar && !hideTopBar }">
                    <!-- Current page-->
                    <router-view></router-view>
                    <!-- End of current page-->
                    <em-footer v-if="showFooter"></em-footer>
                </div>
            </div>
        </div>
        <page-loader v-else-if="!devBackendUnreachable"></page-loader>
        <notifications></notifications>
        <modals @lock-scroll="scrollLocked = !scrollLocked"></modals>
    </div>
</template>

<script>
import sha256 from 'js-sha256';
import { mapGetters, mapState } from 'vuex';

import BaseApi from './api/api_base';
import TeamApi from './api/team_api';
import EmFooter from './components/base/footer.vue';
import EmHeader from './components/base/header.vue';
import MainMenu from './components/base/main_menu.vue';
import Modals from './components/base/modals.vue';
import Notifications from './components/base/notifications.vue';
import PageLoader from './components/base/page_loader.vue';
import TopBarNotifications from './components/base/top_bar_notifications.vue';
import Onboarding from './components/onboarding/onboarding.vue';
import SetupBrowserSize from './mixins/setup_browser_size';
import { BATCH_KINDS, BATCH_STATUS } from './models/batch';
import { INVITATION_STATUS } from './models/invitation';
import { TEAM_MEMBER_STATUS } from './models/team';
import PAGE_NAMES from './router/pages';
import { setGlobalWaffle } from './utils/app_globals';
import dateHelpers from './utils/date_helpers';
import Log from './utils/log';
import { getLoginRedirectUrl } from './utils/login_redirect';
import modalsEnum from './utils/modals_enum';
import waffleDefaults from './utils/waffle';

export default {
    components: {
        EmFooter,
        EmHeader,
        MainMenu,
        Modals,
        Notifications,
        Onboarding,
        PageLoader,
        TopBarNotifications
    },
    mixins: [SetupBrowserSize],
    data() {
        return {
            PAGE_NAMES,
            pageLoaded: false,
            missingOnboardingSurvey: false,
            showBatchLoad: false,
            hideTopBar: true,
            showChromeExtModal: 'signup_from_chext' in this.$route.query,
            scrollLocked: false,
            devBackendUnreachable: false
        };
    },
    computed: {
        backendUrl() {
            return process.env.ENDPOINT_BACKEND || '';
        },
        backendUrlDisplay() {
            return this.backendUrl || 'Vite proxy → http://localhost:8022';
        },
        ...mapState('user', ['user']),
        ...mapState('billing', ['customer']),
        ...mapGetters('batch', ['onboardingBatch', 'premiumBatch']),
        ...mapGetters(['isMobileOrTablet']),
        ...mapGetters('user', ['isTeam']),
        ...mapGetters('billing', ['isPro']),
        showUserOnboarding() {
            return (this.onboardingBatch && !this.onboardingBatch.isComplete()) || this.missingOnboardingSurvey;
        },
        showTopBar() {
            return this.$waffle.switch_is_active('top_navbar_active') && !this.isMobileOrTablet && this.$route.name !== PAGE_NAMES.getPremium && !this.showUserOnboarding && !this.user.isTrial;
        },
        showFooter() {
            return ![PAGE_NAMES.getPremium, PAGE_NAMES.year20, PAGE_NAMES.year20batch, PAGE_NAMES.alerting].includes(this.$route.name);
        }
    },
    beforeMount() {
        this.setupWindowWidth();
        this.$store
            .dispatch('user/fetchUser')
            .then(async (user) => {
                await this.initUser(user);
                await this.initNonBasicUser(user);
                await this.initMyAccount(user);
                window.waffle = window.waffle || waffleDefaults;
                setGlobalWaffle(window.waffle);
                this.initGTM(user);
                this.missingOnboardingSurvey = !this.user.isOnboardingSurveyCompleted;
                this.pageLoaded = true;

                if (!this.showUserOnboarding && this.showChromeExtModal) {
                    this.$bus.emit(this.$bus.events.showModal, modalsEnum.chromeExtension);
                }

                this.$store.dispatch('billing/fetchPlans');
                if (this.$waffle.switch_is_active('referral_widget')) this.initReferral(user);
                if (this.$waffle.switch_is_active('yearly_report_2022')) this.$store.dispatch('referral/fetchYearly2022Suggestions');
                this.displayUserInvitations();
            })
            .catch((err) => {
                if (import.meta.env.DEV && err?.__tag === 'DEV_BACKEND_UNREACHABLE') {
                    this.devBackendUnreachable = true;
                    return;
                }
                if (err?.__tag === 'AUTH_REQUIRED') {
                    Log.warn('Unauthenticated! Please login and try again.');
                    this.redirectToLogin();
                    return;
                }
                Log.error(new Error('Initial user bootstrap failed'), err);
                if (import.meta.env.DEV) {
                    this.devBackendUnreachable = true;
                }
            });
    },
    beforeUnmount() {
        this.removeListener();
    },
    methods: {
        async getOnboardingProfile() {
            await this.$store.dispatch('user/getOnboardingProfile');
        },
        async initUser(user) {
            this.getOnboardingProfile();
            if (!user.config.batchDone) {
                this.$store.dispatch('user/updateUserConfig', {
                    timezone: dateHelpers.getBrowserTimezone()
                });
                window.dataLayer = window.dataLayer || [];
                window.dataLayer.push({
                    event: 'newBasicOnboarding'
                });
                const batches = await this.$store.dispatch('batch/fetchBatches');
                this.pollBatchInBackground();
                return batches;
            }
        },
        pollBatchInBackground() {
            return this.$store.dispatch('batch/pollBatchProgress', { kind: BATCH_KINDS.onboarding, timelapse: 1000 }).then(async () => {
                this.$store.commit('filter/setDataSpan', {
                    timestampTo: Math.floor(new Date(this.onboardingBatch.endDate).valueOf() / 1000)
                });
                await this.$store.dispatch('batch/pollBatchProgress', { kind: BATCH_KINDS.onboardingGap, timelapse: 5000 });
                this.$store.dispatch('user/fetchUser');
            });
        },
        async initMyAccount(user) {
            if (user.permissions(this.$em.constants.USER_PERMISSIONS.canMyAccountBilling)) {
                this.$store.dispatch('billing/fetchInvoices');
                await this.$store.dispatch('billing/fetchCustomer');
            }
            await this.$store.dispatch('batch/fetchBatches');
        },
        initNonBasicUser(user) {
            const promises = [];
            if (user.permissions(this.$em.constants.USER_PERMISSIONS.canManageTeams)) {
                promises.push(
                    this.$store.dispatch('team/fetchTeams').then(() => {
                        this.$store.dispatch('team/fetchInvitations');
                        this.displayCredentialsKONotification();
                    })
                );
            }
            if (user.permissions(this.$em.constants.USER_PERMISSIONS.canAlerting)) {
                promises.push(this.$store.dispatch('alerting/fetchCustomMetrics'));
                promises.push(this.$store.dispatch('alerting/fetchAlerts'));
            }

            return Promise.all(promises);
        },
        initReferral(user) {
            if (user.permissions(this.$em.constants.USER_PERMISSIONS.canReferralProgram)) {
                this.$store.dispatch('referral/fetchStatus');
                this.$store.dispatch('referral/fetchSuggestions');
            }
        },
        initGTM(user) {
            const premiumBatchDone = this.premiumBatch?.status === BATCH_STATUS.done;
            const startOfSubscription = this.customer?.subscription?.startOfSubscription ?? null;
            const role = this.getRole();
            window.dataLayer = window.dataLayer || [];
            const waffleFlags = window.waffle?.FLAGS ?? {};
            window.dataLayer.push({
                userId: sha256(user.googleUserId),
                userRole: role,
                product: user.client.productName,
                email: user.email,
                firstName: user.firstName,
                createdAt: new Date(Number.parseInt(user.created) * 1000).toISOString(),
                lastName: user.lastName,
                flags: waffleFlags,
                premiumBatchDone,
                startOfSubscription,
                event: 'datalayer_ready'
            });
        },
        getRole() {
            if (this.user.isTeamMember) return 'team_member';
            if (this.user.isTrial) return 'trial';
            else if (this.isTeam) return 'team_leader';
            else if (this.isPro) return 'pro';
            else return 'free';
        },
        displayUserInvitations() {
            TeamApi.getInvitations(TeamApi.invitationKind.received).then((invitations) => {
                const pendingInvitations = Object.values(invitations)
                    .reduce((i, acc) => acc.concat(i), [])
                    .filter((i) => i.status === INVITATION_STATUS.pending);
                if (pendingInvitations.length > 0) {
                    this.$bus.emit(this.$bus.events.showModal, modalsEnum.teamUserInvitation, { invitation: pendingInvitations[0], onlyComponent: true });
                }
            });
        },
        displayCredentialsKONotification() {
            const team = this.$store.getters['team/firstTeam'];
            if (!team) return;
            const invalidMembers = team.members.filter((m) => m.status === TEAM_MEMBER_STATUS.inactive);

            if (invalidMembers.length > 0) {
                let membersText = `${invalidMembers[0].email}`;
                if (invalidMembers.length > 1) membersText = `${membersText} and ${invalidMembers.length - 1} others`;

                const message = `<p>We lost access to the following accounts over a week ago: ${membersText}. Metrics won’t be accurate until they log in to Email Meter. Go to Team Management to check the status or <a href="https://help.emailmeter.com/en/article/team-management-and-inviting-team-members-dmxf3q/" target="_blank">read this article for more details.</a></p>`; // eslint-disable-line max-len

                this.$bus.emit(this.$bus.events.notification, {
                    notificationStatus: 'danger',
                    text: message,
                    timeLapse: 0,
                    isHtml: true
                });
            }
        },
        redirectToLogin() {
            const nextURL = encodeURIComponent(window.location.href);
            BaseApi.redirectTo(getLoginRedirectUrl(nextURL));
        },
        onOnboardingFormDismiss() {
            this.showBatchLoad = true;
        },
        onOnboardingDismiss() {
            this.missingOnboardingSurvey = false;
            this.showBatchLoad = false;
            this.getOnboardingProfile();
            if (this.showChromeExtModal) {
                this.$bus.emit(this.$bus.events.showModal, modalsEnum.chromeExtension);
            }
        }
    }
};
</script>
