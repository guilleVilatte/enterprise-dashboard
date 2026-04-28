<template>
    <nav class="navbar is-fixed-top" role="navigation" aria-label="dropdown navigation" :class="{ 'bg-blue': batchLoad }">
        <div class="container is-fluid" :class="{ 'px-2': isMobileOrTablet }">
            <div class="navbar-brand">
                <router-link :to="{ 'path': pathToFilteredPath(reportDefault) }" class="navbar-item" :class="{ 'pl-0': isMobile }">
                    <img :src="logo" alt="Email Meter" class="logo" />
                </router-link>
                <product-pill v-if="!batchLoad" class="my-auto"></product-pill>
                <div class="navbar-burger">
                    <a role="button" class="navbar-link is-arrowless is-flex items-center" aria-label="menu" aria-expanded="false" @click="burgerClick()">
                        <figure class="image is-40x40 mr-2">
                            <img class="is-rounded is-40x40" :src="user.picture" alt="Profile image" />
                        </figure>
                        <i class="em-icon dropdown"></i>
                    </a>
                </div>
            </div>
            <div class="navbar-menu" :class="{ 'is-active': isMenuActive }">
                <div class="navbar-end">
                    <a
                        v-if="!isMobileOrTablet && $waffle.switch_is_active('help_button')"
                        href="https://help.emailmeter.com"
                        aria-label="Help Center"
                        target="_blank"
                        rel="noopener"
                        class="navbar-item"
                    >
                        <span class="icon is-medium" :class="{ 'text-white': batchLoad }">
                            <i class="em-icon menu-help is-size-4"></i>
                        </span>
                    </a>
                    <div class="navbar-item has-dropdown is-hoverable">
                        <a class="navbar-link is-arrowless is-hidden-touch">
                            <figure class="image is-40x40 mr-2">
                                <img class="is-rounded is-40x40" :src="user.picture" alt="Profile image" />
                            </figure>
                            <div class="mr-4" :class="{ 'text-white': batchLoad }">
                                <span class="has-text-weight-bold">{{ user.fullName() }}</span
                                ><br />
                                {{ user.email }}
                            </div>
                            <i class="em-icon dropdown"></i>
                        </a>
                        <div class="navbar-dropdown flex-col flex-1 is-flex-touch">
                            <template v-if="$waffle.switch_is_active('help_button')">
                                <a v-if="isMobileOrTablet" href="http://help.emailmeter.com" target="_blank" rel="noopener" class="navbar-item">
                                    <i class="em-icon menu-help mr-2"></i>
                                    Help
                                </a>
                                <hr v-if="isMobileOrTablet" class="navbar-divider mx-6 is-block" />
                            </template>
                            <a v-if="isMobileOrTablet && !user.client.hasActiveSubscription && !user.isTeamMember" class="navbar-item" @click="goToPage('/get-premium')">
                                <i class="em-icon menu-premium mr-2"></i>
                                Upgrade your plan
                            </a>
                            <hr v-if="isMobileOrTablet && !user.client.hasActiveSubscription && !user.isTeamMember" class="navbar-divider mx-6 is-block" />
                            <a v-if="isMobileOrTablet && canMyAccountBilling" class="navbar-item" @click="goToPage('/account')">
                                <i class="em-icon menu-user mr-2"></i>
                                My Account
                            </a>
                            <hr v-if="isMobileOrTablet && canMyAccountBilling" class="navbar-divider mx-6 is-block" />
                            <a v-if="isMobileOrTablet" class="navbar-item" @click="goToPage('/settings')">
                                <i class="em-icon menu-settings mr-2"></i>
                                Settings
                            </a>
                            <hr v-if="isMobileOrTablet" class="navbar-divider mx-6 is-block" />
                            <div v-if="$waffle.switch_is_active('show_nolt')" class="feedback mb-1">
                                <a href="https://portal.productboard.com/emailmeter/1-email-meter-feedback-board" target="_blank" class="navbar-item mb-1">
                                    <i class="em-icon feedback mr-2"></i>
                                    Share Feedback
                                </a>
                                <hr class="navbar-divider mx-6 is-block" />
                            </div>
                            <a href="/logout" class="navbar-item">
                                <i class="em-icon logout mr-2"></i>
                                Logout
                            </a>
                            <hr v-if="isMobileOrTablet" class="navbar-divider mx-6 is-block" />
                            <div v-if="isMobileOrTablet" class="navbar-item">
                                <div>
                                    <p class="has-text-weight-bold">{{ user.fullName() }}</p>
                                    <p>{{ user.email }}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </nav>
</template>

<script setup>
import { computed, getCurrentInstance, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useStore } from 'vuex';

import logoSvg from '../../../resources/static/images/logo.svg';
import logoIconSvg from '../../../resources/static/images/logo_icon.svg';
import logoIconWhiteSvg from '../../../resources/static/images/logo_icon_white.svg';
import logoWhiteSvg from '../../../resources/static/images/logo_white.svg';
import ProductPill from './product_pill.vue';

const props = defineProps({
    batchLoad: {
        type: Boolean,
        default: false
    }
});

const LOGO = {
    logo: logoSvg,
    white_logo: logoWhiteSvg,
    mobile: logoIconSvg,
    white_mobile: logoIconWhiteSvg
};

const store = useStore();
const router = useRouter();
const instance = getCurrentInstance();
const em = instance?.proxy?.$em;

const isMenuActive = ref(false);

const user = computed(() => store.state.user.user);
const isMobileOrTablet = computed(() => store.getters.isMobileOrTablet);
const isMobile = computed(() => store.getters.isMobile);
const isTeam = computed(() => store.getters['user/isTeam']);
const isPro = computed(() => store.getters['billing/isPro']);
const pathToFilteredPath = computed(() => store.getters['filter/pathToFilteredPath']);

const canMyAccountBilling = computed(() => user.value.permissions(em.constants.USER_PERMISSIONS.canMyAccountBilling));

const logo = computed(() => {
    if (!isMobile.value) {
        if (props.batchLoad) return LOGO.white_logo;
        else return LOGO.logo;
    } else {
        if (props.batchLoad) return LOGO.white_mobile;
        return LOGO.mobile;
    }
});

const reportDefault = computed(() => {
    if (isPro.value || isTeam.value || user.value.isTrial || user.value.isTeamMember) return em.constants.PAGE_PATHS.custom;
    else return em.constants.PAGE_PATHS.monthly;
});

function burgerClick() {
    isMenuActive.value = !isMenuActive.value;
}

function goToPage(path) {
    isMenuActive.value = false;
    router.push({ path });
}
</script>

<style lang="scss" scoped>
@import '../../styles/mixins';
@import '../../styles/variables';

.navbar {
    height: $navbar-height;
    transition: top 0.5s;
    z-index: 30;
}

// This is the logo
.navbar-brand {
    > :not(.navbar-burger) {
        img {
            max-height: 1.75rem;
        }
    }
}

.is-40x40 {
    width: 40px;
    height: 40px;
}

.navbar-item {
    display: flex;
    align-items: center;
}

.navbar-burger {
    width: unset;
}

// Also logo. Mobile
@include mobile {
    .navbar-brand img.logo {
        max-height: 3rem;
    }
}

.bg-blue {
    background-color: #0a1b3e;
}
</style>
