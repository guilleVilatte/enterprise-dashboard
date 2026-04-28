<template>
    <div class="p-2 bg-gray-400 w-full flex">
        <i class="em-icon clock my-auto mr-2 ml-8"></i>
        <p class="my-auto">
            <b>Only {{ daysLeft + 1 }} {{ daysLeft > 1 ? 'days' : 'day' }} left in your Free Trial!</b> {{ text }}
        </p>
        <router-link tag="a" :to="{ path: '/get-premium/select-product' }" class="button is-transparent border border-solid border-gray-600 mx-2 font-bold" @click.native="ctaClick">
            {{ isTeam ? 'Keep my Team' : 'Upgrade Account' }}</router-link
        >
    </div>
</template>

<script setup>
import dayjs from 'dayjs';
import { computed } from 'vue';
import { useStore } from 'vuex';

const store = useStore();

const daysLeft = computed(() => store.getters['billing/daysLeft']);
const subscriptionPeriodEnd = computed(() => store.getters['billing/subscriptionPeriodEnd']);
const isTeam = computed(() => store.getters['user/isTeam']);

const text = computed(() => {
    if (isTeam.value) return `Subscribe before ${dayjs.unix(subscriptionPeriodEnd.value).format('MM/DD/YYYY')} to keep access to your Team dashboard`;
    return `Subscribe to continue enjoying all the features before ${dayjs.unix(subscriptionPeriodEnd.value).format('MM/DD/YYYY')}`;
});

function ctaClick() {
    window.dataLayer.push({ event: 'marqueeUpgradeClick' });
}
</script>

<style lang="scss" scoped>
$gray-600: #1d1e20;
.bg-gray-400 {
    background-color: #d0d5dd !important;
}

.button {
    border-color: $gray-600 !important;
}
</style>
