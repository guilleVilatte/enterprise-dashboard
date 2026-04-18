<template>
    <multi-form
        :forms="formQuestions"
        :steps="STEPS"
        :selected-values="selectedValues"
        :while-onboarding="isWhileOnboarding"
        @form-dismissed="onFormDismissed"
        @form-selected-choice="onFormSelectedChoice"
        @form-selected-personal="onFormSelectedPersonal"
        @show-team="updateShowTeam"
    >
        <template v-slot:back-button-text>Back</template>
        <template v-slot:confirm-button-text>Confirm</template>
        <template v-if="isWhileOnboarding" v-slot:hint-footer>
            <hr class="w-full" />
            <p class="has-text-weight-bold">We're nearly finished</p>
            <p class="is-size-7">Email Meter is now collecting your email stats.</p>
            <progress v-if="onboardingBatch" class="progress is-small is-primary" :value="onboardingBatch.progress" max="100">{{ onboardingBatch.progress }}</progress>
        </template>
    </multi-form>
</template>

<script>
import { mapGetters } from 'vuex';

import UserApi from '../../api/user_api';
import MultiForm from '../onboarding/multi_form.vue';
import { questions, STEPS } from './form_data';

export default {
    name: 'OnboardingForm',
    components: { MultiForm },
    data() {
        return { questions, STEPS, isWhileOnboarding: false, selectedValues: {} };
    },
    computed: {
        ...mapGetters('batch', ['onboardingBatch']),
        ...mapGetters(['isMobile']),
        templateTexts() {
            if (this.isWhileOnboarding)
                return {
                    title: 'Welcome to Email Meter!',
                    subtitle: 'We’re preparing your first report — this will take a few minutes.'
                };
            else
                return {
                    title: 'Before returning to Email Meter...',
                    subtitle: 'Tell us a bit about yourself to enjoy custom insights in the future!'
                };
        },
        formQuestions() {
            if (this.isMobile) {
                const mobileQuestions = questions.splice(0, 4);
                return mobileQuestions;
            }
            return questions;
        }
    },
    mounted() {
        this.isWhileOnboarding = this.onboardingBatch && !this.onboardingBatch.isComplete();
    },
    methods: {
        onFormDismissed() {
            this.$emit('form-dismissed');
        },
        onFormSelectedChoice(field, choiceValue) {
            const data = {};
            data[field] = choiceValue;
            this.selectedValues[field] = choiceValue;
            UserApi.updateOnboardingProfile({ [field]: choiceValue }).catch(() => undefined);
        },
        onFormSelectedPersonal(personalData) {
            Object.assign(this.selectedValues, personalData);
            this.$store.dispatch('user/updateOnboardingProfile', personalData).catch(() => undefined);
        },
        updateShowTeam(value) {
            this.$emit('show-team', value);
        }
    }
};
</script>
