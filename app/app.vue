<template>
    <div id="emailmeter-app" :class="[scrollLocked ? 'overflow-hidden fixed h-screen w-full' : '']">
        <div v-if="pageLoaded" id="page" class="is-flex flex-1 flex-col" :class="{ 'has-top-bar': showTopBar && !hideTopBar }">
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
        <page-loader v-else></page-loader>
        <notifications></notifications>
        <modals @lock-scroll="scrollLocked = !scrollLocked"></modals>
    </div>
</template>

<script>
import sha256 from 'js-sha256';
import Vue from 'vue';
import { mapGetters, mapState } from 'vuex';

import BaseApi from './api/api_base';
import TeamApi from './api/team_api';
import EmFooter from './components/base/footer.vue';
import EmHeader from './components/base/header.vue';
import MainMenu from './components/base/main_menu.vue';
import Modals from './components/base/modals.vue';
import Notifications from './components/base/notifications.vue';
import PageLoader from './components/base/page_loader.vue';
import TopBarNotifications from './components/base/top_bar_notifications';
import Onboarding from './components/onboarding/onboarding.vue';
import SetupBrowserSize from './mixins/setup_browser_size';
import { BATCH_KINDS, BATCH_STATUS } from './models/batch';
import { INVITATION_STATUS } from './models/invitation';
import { TEAM_MEMBER_STATUS } from './models/team';
import PAGE_NAMES from './router/pages';
import dateHelpers from './utils/date_helpers';
import Log from './utils/log';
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
            scrollLocked: false
        };
    },
    computed: {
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
            .then(async user => {
                this.initErrorHandlers(user);

                await this.initUser(user);
                await this.initNonBasicUser(user);
                await this.initMyAccount(user);
                this.initGTM(user);

                window.waffle = window.waffle || waffleDefaults;
                Vue.prototype.$waffle = window.waffle;
                this.missingOnboardingSurvey = !this.user.isOnboardingSurveyCompleted;
                this.pageLoaded = true;

                if (!this.showUserOnboarding && this.showChromeExtModal) {
                    this.$bus.emit(this.$bus.events.showModal, modalsEnum.chromeExtension);
                }

                this.$store.dispatch('billing/fetchPlans');
                if (this.$waffle.switch_is_active('referral_widget')) this.initReferral(user);
                if (this.$waffle.switch_is_active('yearly_report_2022')) this.$store.dispatch('referral/fetchYearly2022Suggestions');
                this.displayUserInvitations();
                window.addEventListener('unauthenticated', this.forcePageReload);
            })
            .catch(() => {
                Log.warn('Unauthenticated! Please login and try again.');
                this.redirectToLogin();
            });
    },
    beforeDestroy() {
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
            window.dataLayer.push({
                userId: sha256(user.googleUserId),
                userRole: role,
                product: user.client.productName,
                email: user.email,
                firstName: user.firstName,
                createdAt: new Date(Number.parseInt(user.created) * 1000).toISOString(),
                lastName: user.lastName,
                flags: window.waffle.FLAGS,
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
        initErrorHandlers(user) {
            window.bugsnagClient.user = {
                id: user.email,
                email: user.email
            };
        },
        displayUserInvitations() {
            TeamApi.getInvitations(TeamApi.invitationKind.received).then(invitations => {
                const pendingInvitations = Object.values(invitations)
                    .reduce((i, acc) => acc.concat(i), [])
                    .filter(i => i.status === INVITATION_STATUS.pending);
                if (pendingInvitations.length > 0) {
                    this.$bus.emit(this.$bus.events.showModal, modalsEnum.teamUserInvitation, { invitation: pendingInvitations[0], onlyComponent: true });
                }
            });
        },
        displayCredentialsKONotification() {
            const team = this.$store.getters['team/firstTeam'];
            const invalidMembers = team.members.filter(m => m.status === TEAM_MEMBER_STATUS.inactive);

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
            BaseApi.redirectTo(`${process.env.ENDPOINT_BACKEND}/login/basic?next=${nextURL}`);
        },
        forcePageReload() {
            window.location.reload();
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
