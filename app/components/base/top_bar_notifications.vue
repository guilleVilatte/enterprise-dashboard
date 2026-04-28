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

<script setup>
import dayjs from 'dayjs';
import { computed, getCurrentInstance, onBeforeUnmount, onMounted, ref } from 'vue';
import { useStore } from 'vuex';

import DYNAMIC_TEXT from '../../utils/dynamic_topbar.js';
const DEFAULT_TOPBAR = 'enterprise';

const emit = defineEmits(['top-bar-scroll']);
const store = useStore();
const instance = getCurrentInstance();
const em = instance?.proxy?.$em;

const dynamicData = ref({ industry: null, country: null, name: null, preAction: null, postAction: null, usecase: null });
const isDynamic = ref(false);
const interval = ref(null);

const user = computed(() => store.state.user.user);
const isPremiumReferral = computed(() => store.getters['referral/isPremiumReferral']);

const daysSinceRegistration = computed(() => {
    const userCreatedTs = dayjs.unix(user.value.created);
    return dayjs.utc().diff(userCreatedTs) / 1000 / 3600 / 24;
});

const hideEnterprise = computed(() => !user.value.permissions(em.constants.USER_PERMISSIONS.canMyAccountBilling) && !user.value.isTeamMember && !user.value.isTrial && !isPremiumReferral.value);

function setDynamicInterval() {
    isDynamic.value = true;
    changeText();
    interval.value = setInterval(() => {
        changeText();
    }, 60000);
}

function unsetDynamicinterval() {
    isDynamic.value = false;
    clearInterval(interval.value);
}

const selectedTopBar = computed(() => {
    if (hideEnterprise.value) {
        if (daysSinceRegistration.value < 5) {
            return 'newUsers0to4days';
        } else if (daysSinceRegistration.value >= 5 && daysSinceRegistration.value < 7) {
            return 'newUsers5to7days';
        } else {
            setDynamicInterval();
            return DEFAULT_TOPBAR;
        }
    } else {
        unsetDynamicinterval();
        return DEFAULT_TOPBAR;
    }
});

const discountDaysRemaining = computed(() => Math.ceil(7 - daysSinceRegistration.value));

const topBar = computed(() => {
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
            text: `Welcome aboard! You have <b>${discountDaysRemaining.value} days left</b> to unlock all our Pro features with a 50% discount 🎉⌛`,
            buttonText: 'Activate Discount',
            link: 'https://secure.emailmeter.com/get-premium/select-product?discountCode=WELCOMETOEM50',
            bgClass: 'has-background-blue-discount'
        },
        newUsers5to7days: {
            text: `You’ve got <b>${discountDaysRemaining.value} day${discountDaysRemaining.value === 1 ? '' : 's'} left</b> to claim your 50% discount on Pro ⌛`,
            buttonText: 'Claim Now',
            link: 'https://secure.emailmeter.com/get-premium/select-product?discountCode=WELCOMETOEM50',
            bgClass: 'has-background-blue-discount'
        }
    };
    return staticBars[selectedTopBar.value];
});

const dynamicText = computed(() => {
    if (isDynamic.value) {
        if (Math.random() < 0.5) {
            return `<p>${dynamicData.value.preAction} ${dynamicData.value.name} (${dynamicData.value.country[0].toUpperCase() + dynamicData.value.country.slice(1)}, ${
                dynamicData.value.industry
            }) <b>${dynamicData.value.usecase}</b></p>`;
        } else {
            return `<p>${dynamicData.value.name} (${dynamicData.value.country[0].toUpperCase() + dynamicData.value.country.slice(1)}, ${dynamicData.value.industry}) ${
                dynamicData.value.postAction
            } <b>${dynamicData.value.usecase}</b></p>`;
        }
    } else return null;
});

function changeText() {
    for (const key of Object.keys(dynamicData.value)) {
        if (key !== 'name') {
            dynamicData.value[key] = getRandomItem(DYNAMIC_TEXT[key]);
        } else {
            dynamicData.value.name = getRandomItem(DYNAMIC_TEXT.name[dynamicData.value.country]);
        }
    }
}

function handleScroll() {
    let offset = 70;
    if (document.body.scrollHeight - document.documentElement.clientHeight < offset) {
        offset = (document.documentElement.clientHeight - document.body.scrollHeight) / 2;
    }
    emit('top-bar-scroll', window.pageYOffset > offset);
}

function sendEvent() {
    window.dataLayer.push({
        event: 'promoBarClick',
        promoBarActive: isDynamic.value ? 'dynamicPromoBar' : selectedTopBar.value
    });
}

function getRandomItem(list) {
    return list[Math.ceil(Math.random() * (list.length - 1))];
}

onMounted(() => {
    setTimeout(() => {
        emit('top-bar-scroll', false);
    }, 300);
    window.addEventListener('scroll', handleScroll);
});

onBeforeUnmount(() => {
    window.removeEventListener('scroll', handleScroll);
});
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
