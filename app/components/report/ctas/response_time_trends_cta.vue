<template>
    <response-time-trends-mock id="trends_mock">
        <p class="mock-text has-text-centered">See <b>Response Time Trends</b> in Email Meter Pro</p>
        <router-link tag="button" to="/get-premium/paywall?e=paywallResponseTimes" class="button is-primary">
            Get Pro
        </router-link>
    </response-time-trends-mock>
</template>

<script>
import ResponseTimeTrendsMock from '../metrics/response_time_trends_mock.vue';

export default {
    name: 'ResponseTimeTrendsCta',
    components: { ResponseTimeTrendsMock }
};
</script>
