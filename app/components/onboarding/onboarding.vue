<template>
    <div :class="showOnboardingForm ? 'mx-auto my-auto' : 'mx-0 main-container background-blue'">
        <onboarding-form v-if="showOnboardingForm" @form-dismissed="dismiss('form-dismissed')"></onboarding-form>
        <onboarding-batch-loader v-else @close-batchload="dismiss('batch-dismissed')"></onboarding-batch-loader>
    </div>
</template>

<script>
import { mapState } from 'vuex';

import OnboardingBatchLoader from './onboarding_batch_loader.vue';
import OnboardingForm from './onboarding_form.vue';

export default {
    name: 'Onboarding',
    components: { OnboardingBatchLoader, OnboardingForm },
    data() {
        return {
            showOnboardingForm: true
        };
    },
    computed: {
        ...mapState('user', ['user'])
    },
    mounted() {
        if (this.user.isOnboardingSurveyCompleted) {
            this.showOnboardingForm = false;
            const team = this.$store.getters['team/firstTeam'];
            this.dismiss('form-dismissed');
            if (team?.invitations.length) this.showTeam = true;
        }
    },
    methods: {
        dismiss(dismiss) {
            this.$emit(dismiss);
            this.showOnboardingForm = false;
        }
    }
};
</script>
<style scoped lang="scss">
.modal-background {
    background-color: #3b3d40;
}

.background-blue {
    background-color: #0a1b3e;
}
</style>
