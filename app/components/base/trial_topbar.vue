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

<script>
import dayjs from 'dayjs';
import { mapGetters } from 'vuex';

export default {
    computed: {
        ...mapGetters('billing', ['daysLeft', 'subscriptionPeriodEnd']),
        ...mapGetters('user', ['isTeam']),
        text() {
            if (this.isTeam) return `Subscribe before ${dayjs.unix(this.subscriptionPeriodEnd).format('MM/DD/YYYY')} to keep access to your Team dashboard`;
            return `Subscribe to continue enjoying all the features before ${dayjs.unix(this.subscriptionPeriodEnd).format('MM/DD/YYYY')}`;
        }
    },
    methods: {
        ctaClick() {
            window.dataLayer.push({ event: 'marqueeUpgradeClick' });
        }
    }
};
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
