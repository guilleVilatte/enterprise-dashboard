<template>
    <div class="top-notification is-flex justify-center items-center p-3 w-full" :class="[topBar.bgClass, !isDynamic ? 'has-text-white' : 'bg-04']">
        <keep-alive>
            <transition name="fade" mode="out-in">
                <div :key="dynamicText" class="mr-4">
                    <!-- eslint-disable-next-line vue/no-v-html -->
                    <span v-html="isDynamic ? dynamicText : topBar.text"></span>
                </div>
            </transition>
        </keep-alive>
        <keep-alive>
            <transition name="fade" mode="out-in">
                <a
                    :key="dynamicText"
                    class="button is-small rounded"
                    :class="isDynamic ? 'is-gray-900 p-4 dynamic-button' : 'is-white is-outlined'"
                    target="_blank"
                    :href="isDynamic ? 'https://www.emailmeter.com/cp/em-app-trial' : topBar.link"
                    @click="sendEvent"
                >
                    <b>{{ isDynamic ? 'Request a Trial' : topBar.buttonText }}</b>
                </a>
            </transition>
        </keep-alive>
    </div>
</template>

<script>
import dayjs from 'dayjs';
import { mapGetters, mapState } from 'vuex';

import DYNAMIC_TEXT from '../../utils/dynamic_topbar.js';
const DEFAULT_TOPBAR = 'enterprise';

export default {
    name: 'TopBarNotification',
    data() {
        return {
            selected: 0,
            usecases: null,
            dynamicData: { industry: null, country: null, name: null, preAction: null, postAction: null, usecase: null },
            isDynamic: false,
            interval: null
        };
    },
    computed: {
        ...mapState('user', ['user']),
        ...mapGetters('referral', ['isPremiumReferral']),
        daysSinceRegistration() {
            const userCreatedTs = dayjs.unix(this.user.created);
            return dayjs.utc().diff(userCreatedTs) / 1000 / 3600 / 24;
        },
        hideEnterprise() {
            return !this.user.permissions(this.$em.constants.USER_PERMISSIONS.canMyAccountBilling) && !this.user.isTeamMember && !this.user.isTrial && !this.isPremiumReferral;
        },
        selectedTopBar() {
            if (this.hideEnterprise) {
                if (this.daysSinceRegistration < 5) {
                    return 'newUsers0to4days';
                } else if (this.daysSinceRegistration >= 5 && this.daysSinceRegistration < 7) {
                    return 'newUsers5to7days';
                } else {
                    this.setDynamicInterval();
                    return DEFAULT_TOPBAR;
                }
            } else {
                this.unsetDynamicinterval();
                return DEFAULT_TOPBAR;
            }
        },
        discountDaysRemaining() {
            return Math.ceil(7 - this.daysSinceRegistration);
        },
        topBar() {
            const staticBars = {
                enterprise: {
                    text: "Secure. <b>Purpose-built for Enterprise.</b> Make data-driven decisions on your company's email",
                    buttonText: 'Request a Demo',
                    link: 'https://emailmeter.com/enterprise?utm_source=product&utm_medium=secure&utm_campaign=topbar',
                    bgClass: 'has-background-enterprise'
                },
                covid19: {
                    text: '<b>How did COVID-19 affect your email habits?</b> Find out with our free #WFHreport',
                    buttonText: 'Show me my #WFHreport',
                    link: 'https://wfh.emailmeter.com/',
                    bgClass: 'has-background-purple-covid'
                },
                newUsers0to4days: {
                    text: `Welcome aboard! You have <b>${this.discountDaysRemaining} days left</b> to unlock all our Pro features with a 50% discount 🎉⌛`,
                    buttonText: 'Activate Discount',
                    link: 'https://secure.emailmeter.com/get-premium/select-product?discountCode=WELCOMETOEM50',
                    bgClass: 'has-background-blue-discount'
                },
                newUsers5to7days: {
                    text: `You’ve got <b>${this.discountDaysRemaining} day${this.discountDaysRemaining === 1 ? '' : 's'} left</b> to claim your 50% discount on Pro ⌛`,
                    buttonText: 'Claim Now',
                    link: 'https://secure.emailmeter.com/get-premium/select-product?discountCode=WELCOMETOEM50',
                    bgClass: 'has-background-blue-discount'
                }
            };
            return staticBars[this.selectedTopBar];
        },
        dynamicText() {
            if (this.isDynamic) {
                if (Math.random() < 0.5) {
                    return `<p>${this.dynamicData.preAction} ${this.dynamicData.name} (${this.dynamicData.country[0].toUpperCase() + this.dynamicData.country.slice(1)}, ${
                        this.dynamicData.industry
                    }) <b>${this.dynamicData.usecase}</b></p>`;
                } else {
                    return `<p>${this.dynamicData.name} (${this.dynamicData.country[0].toUpperCase() + this.dynamicData.country.slice(1)}, ${this.dynamicData.industry}) ${
                        this.dynamicData.postAction
                    } <b>${this.dynamicData.usecase}</b></p>`;
                }
            } else return null;
        }
    },
    created() {
        setTimeout(() => {
            this.$emit('top-bar-scroll', false);
        }, 300);
        window.addEventListener('scroll', this.handleScroll);
    },
    unmounted() {
        window.removeEventListener('scroll', this.handleScroll);
    },
    methods: {
        setDynamicInterval() {
            this.isDynamic = true;
            this.changeText();
            this.interval = setInterval(() => {
                this.changeText();
            }, 60000);
        },
        unsetDynamicinterval() {
            this.isDynamic = false;
            clearInterval(this.interval);
        },
        changeText() {
            for (const key of Object.keys(this.dynamicData)) {
                if (key !== 'name') {
                    this.dynamicData[key] = this.getRandomItem(DYNAMIC_TEXT[key]);
                } else {
                    this.dynamicData.name = this.getRandomItem(DYNAMIC_TEXT.name[this.dynamicData.country]);
                }
            }
        },
        handleScroll() {
            let offset = 70;
            if (document.body.scrollHeight - document.documentElement.clientHeight < offset) {
                offset = (document.documentElement.clientHeight - document.body.scrollHeight) / 2;
            }
            this.$emit('top-bar-scroll', window.pageYOffset > offset);
        },
        sendEvent() {
            window.dataLayer.push({
                event: 'promoBarClick',
                promoBarActive: this.isDynamic ? 'dynamicPromoBar' : this.selectedTopBar
            });
        },
        getRandomItem(list) {
            return list[Math.ceil(Math.random() * (list.length - 1))];
        }
    }
};
</script>

<style lang="scss" scoped>
$gray-900: #1d1e20;
@import '../../styles/variables';

.top-notification {
    position: fixed;
    top: 0;
    z-index: 30;
}
.is-gray-900 {
    color: $gray-900;
}
.has-background-purple-covid {
    background-color: #8e52f4 !important;
}

.has-background-blue-discount {
    background-color: #0996fc;
}

.has-background-enterprise {
    background-color: $enterprise-color;
    color: black;
}

.bg-04 {
    color: black;
    background-image: linear-gradient(90deg, rgba(255, 212, 26, 1) 0%, rgba(255, 135, 31, 1) 25%, rgba(255, 212, 26, 1) 50%, rgba(255, 135, 31, 1) 75%, rgba(255, 212, 26, 1) 100%);
    background-size: 400% 100%;
    transition: background-position 4s ease-in-out;
}

.bg-04:hover {
    background-position: 100% 0;
}

.dynamic-button {
    background: none !important;
    border: solid 1px $gray-900 !important;
    &:hover {
        box-shadow:
            0px 1px 2px rgba(0, 0, 0, 0.1),
            0px 1px 4px rgba(0, 0, 0, 0.2);
    }
}

.fade-enter {
    opacity: 0;
    transform: translateY(-20px);
}

.fade-enter-active {
    top: -100;
    transition: all 0.5s ease-in-out;
}

.fade-leave-active {
    opacity: 0;
    transform: translateY(20px);
    transition: all 0.5s ease-in-out;
}
</style>
