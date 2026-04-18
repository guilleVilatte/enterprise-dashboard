<template>
    <paywall-modal :illustration="illustrations[modalData.type]" :title="titles[modalData.type]" :tracking-event="trackingEvents[modalData.type]"></paywall-modal>
</template>

<script>
import illustrationAdvancedFilters from '../../../resources/static/images/illustration_advanced_filters_paywall.png';
import illustrationBusinessHours from '../../../resources/static/images/illustration_business_hours_paywall.png';
import illustrationExport from '../../../resources/static/images/illustration_export.svg';
import illustrationTrialCsvPaywall from '../../../resources/static/images/illustration_trial_csv_paywall.png';
import illustrationTrialPaywall from '../../../resources/static/images/illustration_trial_paywall.png';
import PaywallModal from '../paywall/paywall_modal.vue';
import ModalMixin from './mixins/modal_mixin';

export default {
    name: 'PaywallHub',
    components: {
        PaywallModal
    },
    mixins: [ModalMixin],
    data() {
        return {
            illustrations: {
                advancedFilters: illustrationAdvancedFilters,
                businessHours: illustrationBusinessHours,
                exportCsv: illustrationExport,
                trial: illustrationTrialPaywall,
                trialCsv: illustrationTrialCsvPaywall
            },
            titles: {
                advancedFilters: 'Would you like to use Advanced filters?',
                businessHours: 'Would you like to use Business Hours?',
                exportCsv: 'Would you like to export your data?',
                automatedMessages: 'Need to remove automated messages?'
            },
            trackingEvents: {
                advancedFilters: 'paywallAdvancedFilters',
                businessHours: 'paywallBusinessHours',
                exportCsv: 'paywallExportReport'
            },
            texts: {
                trial: 'Want to explore all our features?',
                trialCsv: ' Start exporting your raw data into a CSV file for further analysis.'
            }
        };
    },
    computed: {
        isTrialModal() {
            return ['trial', 'trialCsv'].includes(this.modalData.type);
        }
    }
};
</script>
