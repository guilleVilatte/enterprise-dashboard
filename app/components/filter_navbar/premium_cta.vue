<template>
    <div v-if="isShown">
        <p class="mt-6 text-gray-600 text-xs max-w-sm">Upgrade your plan to access two years of historical email data.</p>
        <router-link class="button is-primary mt-3 is-small rounded-lg" :to="{ path: '/get-premium/select-product' }" @click.native="ctaClick">Upgrade now</router-link>
    </div>
</template>

<script>
import { mapState } from 'vuex';

export default {
    name: 'PremiumCta',
    computed: {
        ...mapState('user', ['user']),
        isShown() {
            const canCustomReport = this.user.permissions(this.$em.constants.USER_PERMISSIONS.canCustomReport);
            return this.user.isTrial || !canCustomReport;
        }
    },
    methods: {
        ctaClick() {
            window.dataLayer.push({ event: 'twoYearsCheckout' });
        }
    }
};
</script>
