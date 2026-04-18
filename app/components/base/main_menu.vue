<template>
    <nav id="main-menu" :class="{ 'is-fixed-bottom': isMobileOrTablet }">
        <div :class="{ tabs: isMobileOrTablet, menu: !isMobileOrTablet }">
            <ul :class="{ 'menu-list': !isMobileOrTablet }">
                <router-link v-if="!isMobileOrTablet" tag="li" :to="{ 'path': pathToFilteredPath(reportDefault) }" :class="{ 'is-active': $route.name === 'report' }">
                    <a class="is-flex flex-col">
                        <i class="em-icon menu-monthly-report mb-2 mt-1"></i>
                        Report
                    </a>
                </router-link>
                <template v-else>
                    <router-link tag="li" :to="{ 'path': pathToFilteredPath($em.constants.PAGE_PATHS.monthly) }" active-class="is-active">
                        <a class="is-flex flex-col">
                            <i class="em-icon menu-monthly-report mb-2"></i>
                            <span v-if="showLabels">Monthly</span>
                        </a>
                    </router-link>
                    <router-link tag="li" :to="{ 'path': pathToFilteredPath($em.constants.PAGE_PATHS.weekly) }" active-class="is-active">
                        <a class="is-flex flex-col">
                            <i class="em-icon menu-weekly-report mb-2"></i>
                            <span v-if="showLabels">Weekly</span>
                        </a>
                    </router-link>
                    <router-link tag="li" :to="{ 'path': pathToFilteredPath($em.constants.PAGE_PATHS.custom) }" active-class="is-active">
                        <a class="is-flex flex-col">
                            <i class="em-icon menu-custom-report mb-2"></i>
                            <span v-if="showLabels">Custom Dates</span>
                        </a>
                    </router-link>
                </template>
                <router-link v-if="canSeeMyTeam" tag="li" :to="{ 'path': pathToFilteredPath($em.constants.PAGE_PATHS.team) }" active-class="is-active">
                    <a class="is-flex flex-col">
                        <i class="em-icon menu-team mb-2"></i>
                        <span v-if="showLabels">My Team</span>
                    </a>
                </router-link>
                <li v-if="showDelegatedAcounts" @click="showBaitModal">
                    <a class="delegated-accounts is-flex flex-col has-text-centered">
                        <i class="em-icon menu-delegated-accounts mb-2"></i>
                        <span v-if="showLabels">Delegated Inboxes</span>
                    </a>
                </li>
                <li
                    v-if="$waffle.switch_is_active('yearly_report_2022')"
                    class="relative"
                    :class="{ 'is-active': $route.path === $em.constants.PAGE_PATHS.yearlyReport2022 }"
                    @click.stop="onAnnualMenuItemClick"
                >
                    <a class="is-flex flex-col has-text-centered">
                        <i class="em-icon news mb-2"></i>
                        <span v-if="showLabels">Annual Report</span>
                        <span v-if="showLabels" class="font-bold mt-2 premium-tag">NEW</span>
                    </a>
                    <div v-if="isYearlyReportPopupVisible" class="absolute p-6 has-text-white rounded-md shadow-xl yearly-report-popup">
                        <div class="relative">
                            <i class="em-icon cancel absolute top-0 right-0 is-size-9 cursor-pointer" @click.stop="hideYearlyReportPopup"></i>
                        </div>
                        <p class="has-text-weight-bold">Visualize your 2022 in emails</p>
                        <p class="my-4 is-size-8 leading-normal">
                            Take a look back and discover how you used email over the last year. Are you a fast responder? Did you receive more emails than the average? What should you aim to improve
                            in 2023? Find out now!
                        </p>
                        <a class="max-w-max ml-auto is-size-7 p-0 has-text-weight-bold has-text-white opacity-100 hover:underline hover:text-white border-0" @click.stop="onSeeMyReportClick"
                            >See my report</a
                        >
                    </div>
                </li>
                <li v-if="this.$waffle.switch_is_active('alerting')" class="relative" :class="{ 'is-active': isCustomMetricMenuActive }" @click.stop="onCustomMetricsItemClick">
                    <a class="is-flex flex-col has-text-centered yearly-report">
                        <i class="em-icon menu-weekly-report mb-2"></i>
                        <span v-if="showLabels">Custom Metrics</span>
                    </a>
                    <div v-if="false" class="absolute p-6 has-text-white rounded-md shadow-xl yearly-report-popup">
                        <div class="relative">
                            <i class="em-icon cancel absolute top-0 right-0 is-size-9 cursor-pointer" @click.stop="hideCustomMetricsPopup"></i>
                        </div>
                        <p class="has-text-weight-bold">Introducing your Custom Metrics</p>
                        <p class="my-4 is-size-8 leading-normal">Create permanent filters for your metrics, so you’re always kept up to date with the insights you need, for the users you want.</p>
                        <p class="mt-6">Set <b>Goals</b> and <b>Alerts</b> to be notified of any important changes!</p>
                        <a
                            class="max-w-max mt-6 ml-auto is-size-7 p-0 has-text-weight-bold has-text-white opacity-100 hover:underline hover:text-white border-0 underline"
                            @click.stop="onCustomMetricsItemClick"
                            >Take me to Custom Metrics</a
                        >
                    </div>
                </li>
                <router-link tag="li" :to="`/benchmarks`" active-class="is-active">
                    <a class="is-flex flex-col">
                        <i class="em-icon graph mb-2"></i>
                        <span v-if="showLabels">Benchmarks</span>
                    </a>
                </router-link>
            </ul>
            <ul v-if="!isMobileOrTablet" class="push-bottom" :class="{ 'menu-list': !isMobileOrTablet }">
                <router-link v-if="$waffle.switch_is_active('referral_program') && canReferralProgram" tag="li" to="/referral" active-class="is-active">
                    <a class="premium">
                        <i class="em-icon menu-gift mb-2"></i>
                        <span class="referral-tag">Get Pro for free</span>
                    </a>
                </router-link>
                <router-link v-else-if="showGoPremium" tag="li" to="/get-premium/paywall" active-class="is-active">
                    <a class="premium">
                        <i class="em-icon menu-premium mb-2"></i>
                        <span class="premium-tag">Unlock Pro</span>
                    </a>
                </router-link>
                <router-link v-if="showMyAccount" tag="li" to="/account" active-class="is-active">
                    <a aria-label="My Account">
                        <i class="em-icon menu-user"></i>
                    </a>
                </router-link>
                <router-link tag="li" to="/settings" active-class="is-active">
                    <a aria-label="Settings">
                        <i class="em-icon menu-settings"></i>
                    </a>
                </router-link>
            </ul>
        </div>
    </nav>
</template>

<script>
import { mapGetters, mapState } from 'vuex';

import { PAGE_PATHS } from '../../constants/em';
import { BATCH_STATUS } from '../../models/batch';
import PAGE_NAMES from '../../router/pages';
import modalsEnum from '../../utils/modals_enum';

export default {
    name: 'MainMenu',
    data() {
        return {
            isYearlyReportPopupCloseButtonClicked: false,
            isCustomMetricsCloseButtonClicked: false
        };
    },
    computed: {
        ...mapState('user', ['user']),
        ...mapState('alerting', ['customMetrics']),
        ...mapState('billing', ['customer', 'isPro']),
        ...mapGetters('filter', ['pathToFilteredPath']),
        ...mapGetters(['isMobileOrTablet']),
        ...mapGetters('batch', ['yearly2022Batch', 'onboardingBatch', 'premiumBatch']),
        ...mapGetters('user', ['isTeam']),
        ...mapGetters('billing', ['isPro']),
        canSeeMyTeam() {
            return this.user.permissions(this.$em.constants.USER_PERMISSIONS.canSeeMyTeam);
        },
        // eslint-disable-next-line complexity
        reportDefault() {
            if (this.isPro || this.isTeam || this.user.isTrial || this.user.isTeamMember) return this.$em.constants.PAGE_PATHS.custom;
            else return this.$em.constants.PAGE_PATHS.monthly;
        },
        canMyAccountBilling() {
            return this.user.permissions(this.$em.constants.USER_PERMISSIONS.canMyAccountBilling);
        },
        canReferralProgram() {
            return this.user.permissions(this.$em.constants.USER_PERMISSIONS.canReferralProgram);
        },
        canAlerting() {
            return this.user.permissions(this.$em.constants.USER_PERMISSIONS.canAlerting);
        },
        showDelegatedAcounts() {
            return !this.isMobileOrTablet && this.$waffle.switch_is_active('delegated_inboxes');
        },
        showGoPremium() {
            return (!this.user.client.hasActiveSubscription && !this.user.isTeamMember) || this.user.isTrial;
        },
        showMyAccount() {
            const hasSubscription = this.customer?.subscription?.id;
            return this.canMyAccountBilling && !this.user.isTrial && hasSubscription;
        },
        isYearlyReportPopupVisible() {
            return (
                !this.isMobileOrTablet &&
                this.onboardingBatch &&
                !this.yearly2022Batch &&
                !this.isYearlyReportPopupCloseButtonClicked &&
                ![PAGE_NAMES.year22, PAGE_NAMES.year22batch].includes(this.$route.name)
            );
        },
        isCustomMetricPopupVisible() {
            return (
                this.premiumBatch?.status === BATCH_STATUS.done &&
                !this.customMetrics.length > 0 &&
                !this.isMobileOrTablet &&
                !this.isCustomMetricsCloseButtonClicked &&
                !PAGE_NAMES.customMetrics.includes(this.$route.name)
            );
        },
        showLabels() {
            return !this.$waffle.switch_is_active('yearly_report_2022') || (!this.isMobileOrTablet && this.$waffle.switch_is_active('yearly_report_2022'));
        },
        isCustomMetricMenuActive() {
            return [PAGE_NAMES.customMetrics, PAGE_NAMES.customMetric].includes(this.$route.name);
        }
    },
    methods: {
        showBaitModal() {
            window.dataLayer.push({
                event: 'delegatedModalOpen'
            });
            this.$bus.emit(this.$bus.events.showModal, modalsEnum.enterpriseBait, { isLarge: true });
        },
        hideYearlyReportPopup() {
            this.isYearlyReportPopupCloseButtonClicked = true;
        },
        hideCustomMetricsPopup() {
            this.isCustomMetricsCloseButtonClicked = true;
        },
        goToYearly2022Report() {
            if (this.yearly2022Batch?.status === BATCH_STATUS.done) {
                this.$router.push({ name: PAGE_NAMES.year22 });
            } else {
                this.$router.push({ name: PAGE_NAMES.year22batch });
            }
        },
        onAnnualMenuItemClick() {
            this.goToYearly2022Report();
            window.dataLayer.push({
                event: 'anualMenuItemClick'
            });
        },
        // TODO: I've changed this function to have the same name as the text of the button. Should I also change the event?
        onSeeMyReportClick() {
            this.goToYearly2022Report();
            window.dataLayer.push({
                event: 'discoverDataClick'
            });
        },
        onCustomMetricsItemClick() {
            this.isCustomMetricsCloseButtonClicked = true;
            if (this.$route.path === PAGE_PATHS.customMetrics) {
                this.$bus.emit(this.$bus.events.openAlertingMenu);
            } else this.$router.push({ name: PAGE_NAMES.customMetrics });
        }
    }
};
</script>

<style lang="scss" scoped>
@import '../../styles/mixins';
@import '../../styles/variables';

$menu-background-color: #212529;

#main-menu {
    transition: min-height 0.5s;
    background-color: $menu-background-color;
    bottom: 0;
    @include desktop {
        padding: 1px 0;
        width: 95px;
        position: fixed;
        min-height: calc(100vh - #{$navbar-height});
        display: flex;
    }

    @include touch {
        min-width: 100%;
        position: fixed;
        z-index: 15;
    }
}

.menu {
    padding: 1rem 0;
    display: flex;
    flex-direction: column;
    width: 100%;

    .push-bottom {
        margin-top: auto;
    }

    ul {
        li {
            &:not(:last-child) {
                margin-bottom: 0.5rem;
            }

            &.is-active {
                a {
                    opacity: 1;
                    border-right: 2px solid $yellow;

                    &.yearly-report {
                        border-color: #4e70e8;

                        &:hover {
                            border-color: #799bf0;
                        }

                        &:focus {
                            border-color: #94b3f5;
                        }
                    }

                    &.premium {
                        i {
                            opacity: 1;
                        }
                    }
                }
            }
            a {
                border-radius: 0;
                color: #fff;
                display: flex;
                flex-direction: column;
                align-items: center;
                font-size: $size-8;
                opacity: 0.4;
                border-right: 2px solid transparent;
                padding: 0.5rem 0.75em;

                &.premium {
                    opacity: 1;

                    &:hover {
                        i {
                            transition: opacity 0.15s ease-in-out;
                            opacity: 1;
                        }
                    }

                    i {
                        opacity: 0.4;
                    }
                }

                &:hover {
                    background-color: transparent;
                    opacity: 1;
                    transition: opacity 0.15s ease-in-out;
                }

                i {
                    font-size: $size-3;
                }
            }
        }
    }
}

.tabs {
    ul {
        li {
            flex: 1;

            &.is-active {
                a {
                    border-bottom: unset;
                    border-top: 2px solid $yellow;

                    &.yearly-report {
                        border-color: #4e70e8;

                        &:hover {
                            border-color: #799bf0;
                        }

                        &:focus {
                            border-color: #94b3f5;
                        }
                    }
                }
            }

            a {
                padding: 0.75rem 0rem;
                border-top: 2px solid transparent;
                border-bottom: unset;

                i {
                    font-size: $size-8;
                    display: inline-flex;
                    margin-bottom: 0.25rem;
                }
            }
        }
    }
}

.referral-tag {
    background-color: $primary;
    opacity: 1;
    font-size: 0.625rem;
    padding: 0.25rem 0.2rem;
    border-radius: 10px;
    vertical-align: top;
    margin: 0 auto;
    text-align: center;
}

.premium-tag {
    background-color: $yellow;
    opacity: 1;
    font-size: 0.625rem;
    padding: 0 0.2rem;
    border-radius: 5px;
    color: $menu-background-color;
    vertical-align: top;
    margin: 0 auto;
}

.yearly-report-popup {
    $color: #0a1b3e;
    width: 512px;
    top: -42px;
    left: 111px;
    background: $color;

    &::before {
        $size: 18px;
        content: '';
        position: absolute;
        border-style: solid;
        border-width: $size/2;
        border-color: transparent;
        border-right-color: $color;
        top: calc(50% - #{$size / 2});
        left: -$size;
    }
}
</style>
