<template>
    <section id="generic-paywall" class="section">
        <paywall-screen title="Would you like to become a Pro user?" :illustration="illustrationPaywall"></paywall-screen>
    </section>
</template>

<script>
import illustrationGenericPaywall from '../../../resources/static/images/illustration_custom_report_paywall.svg';
import PaywallScreen from '../../components/paywall/paywall_screen.vue';

export default {
    name: 'GenericPaywall',
    components: {
        PaywallScreen
    },
    data() {
        return {
            illustrationPaywall: illustrationGenericPaywall
        };
    },
    beforeMount() {
        const queryEvent = this.$route.query.e;
        if (queryEvent) this.$router.replace({ query: {} });
        window.dataLayer.push({ event: queryEvent || 'paywallGeneric' });
    }
};
</script>
