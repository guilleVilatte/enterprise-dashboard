<template>
    <div class="has-background-grey-light py-6 rounded">
        <div class="border-bottom px-6 pb-5">
            <p class="font-bold mb-3">We’re improving your Benchmarks experience</p>
            <p>This extra information will allow us to give you more accurate insights and comparisons into your email habits.</p>
        </div>
        <personal-step class="py-5 border-bottom" :current-values="personalInfo" @select-personal="saveChange"></personal-step>
        <div class="px-6 pt-5">
            <div class="text-right">
                <button class="button is-medium is-outlined font-bold text-gray-900 hover:text-blue-600" @click="$emit('close')">
                    Update Benchmarks Later
                </button>
                <button class="button is-medium is-primary font-bold" :disabled="saveDisabled" @click="saveInfo">
                    Save
                </button>
            </div>
        </div>
    </div>
</template>

<script>
import { mapState } from 'vuex';

import PersonalStep from '../onboarding/personal_step.vue';
import ModalMixin from './mixins/modal_mixin';

export default {
    name: 'PersonalOnboarding',
    components: { PersonalStep },
    mixins: [ModalMixin],
    data() {
        return {
            personalInfo: {}
        };
    },
    computed: {
        ...mapState('user', ['user', 'onboardingProfile']),
        saveDisabled() {
            const mandatoryFilled = this.personalInfo.use && Boolean(this.personalInfo.country);
            let optional = false;
            if (this.personalInfo.use !== 'work' && mandatoryFilled) optional = false;
            else if (!this.personalInfo.workArea) optional = true;
            return !mandatoryFilled || optional;
        }
    },
    watch: {
        onboardingProfile: {
            immediate: true,
            handler(newVal) {
                if (newVal) {
                    this.personalInfo = Object.assign({}, newVal);
                }
            }
        }
    },
    methods: {
        saveChange(data) {
            this.personalInfo[data.field] = data.val;
        },
        saveInfo() {
            this.$store
                .dispatch('user/updateOnboardingProfile', this.personalInfo)
                .then(() => {
                    this.$emit('close');
                })
                .catch(() => {
                    this.saving = false;
                    this.$bus.emit(this.$bus.events.notification, {
                        notificationStatus: 'danger',
                        text: "We've encountered an error updating your Benchmarks, please try again or reach out to us via the chat bubble below"
                    });
                });
        }
    }
};
</script>

<style scoped>
.border-bottom {
    border-bottom: solid 3px #e7eaee;
}

.button:focus {
    border: none !important;
}
</style>
