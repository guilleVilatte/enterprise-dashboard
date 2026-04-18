<template>
    <div class="box p-0">
        <div class="p-6 header">
            <paywall-screen-header :illustration="illustration" :features="titleFeatures" :title="title" :go-premium="goPremium">
                <template v-slot:subtitle>
                    Start enjoying the benefits of a Pro user now for just
                    <span class="has-text-primary has-text-weight-bold">${{ STRIPE_PRICING.yearlyJune2019 }}/month</span>
                    billed yearly. You can cancel anytime.
                </template>
            </paywall-screen-header>
        </div>
        <div class="p-6">
            <section>
                <div class="columns">
                    <paywall-screen-feature
                        v-for="(feature, i) in footerFeatures"
                        :key="i"
                        class="column"
                        :illustration="feature.illustration"
                        :title="feature.title"
                        :body="feature.body"
                        :know-more-link="feature.knowMoreLink"
                    ></paywall-screen-feature>
                </div>
                <component :is="faqsComponent"></component>
            </section>
        </div>
    </div>
</template>

<script>
import { STRIPE_PRICING } from '../../models/billing';
import DefaultFaqs from './default_faqs.vue';
import { FOOTER_FEATURES, TITLE_FEATURES } from './paywall_defaults';
import PaywallScreenFeature from './paywall_screen_feature.vue';
import PaywallScreenHeader from './paywall_screen_header.vue';

export default {
    name: 'PaywallScreen',
    components: {
        PaywallScreenHeader,
        DefaultFaqs,
        PaywallScreenFeature
    },
    props: {
        illustration: {
            type: String,
            required: true
        },
        title: {
            type: String,
            required: true
        },
        titleFeatures: {
            type: Array,
            default: () => TITLE_FEATURES
        },
        footerFeatures: {
            type: Array,
            default: () => FOOTER_FEATURES
        },
        faqsComponent: {
            type: Object,
            default: () => DefaultFaqs
        },
        goPremium: {
            type: Object,
            default() {
                return {
                    link: '/get-premium/select-product',
                    btnText: 'Get Pro'
                };
            }
        }
    },
    data() {
        return {
            STRIPE_PRICING
        };
    }
};
</script>

<style lang="scss" scoped>
@import '../../styles/mixins';
@import '../../styles/variables';

.header {
    background-color: $enterprise-color;
    border-top-left-radius: $radius;
    border-top-right-radius: $radius;
}
</style>
