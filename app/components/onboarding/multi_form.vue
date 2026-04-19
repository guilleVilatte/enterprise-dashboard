<template>
    <!-- eslint-disable max-len -->
    <div class="is-active is-large">
        <div v-if="!isMobile" class="modal-background"></div>
        <div class="p-4" :class="{ 'modal-content': !isMobile }">
            <div class="mx-auto px-4 md:px-0 md:text-center mb-6">
                <p class="text-xs md:text-3xl font-bold mb-0">{{ whileOnboarding ? title : 'Before returning to Email Meter...' }}</p>
                <p class="text-xs md:text-lg has-text-grey-darker mt-0">{{ subtitle }}</p>
            </div>
            <div v-if="currentForm" id="multi-form" class="is-flex flex-col m-auto rounded sm:mb-10">
                <div class="columns flex-1 is-gapless max-w-screen-lg">
                    <div class="column rounded-l is-8-tablet bg-gray-200" :class="{ 'w-1/2': !isMobile }">
                        <div class="h-full is-flex flex-col bg-sb-20">
                            <div class="border-bottom p-6 sm:p-4 md:mb-5 sm:mb-4">
                                <h2 class="text-sm md:text-lg font-bold">{{ currentForm.action == 'mobile' ? teamSizeLabel : currentForm.title }}</h2>
                            </div>
                            <personal-step v-if="currentForm.field === steps.personal" @select-personal="selectPersonalChoice"></personal-step>
                            <div v-else class="flex-1 p-4 pt-0 md:p-6 h-full">
                                <template v-if="currentForm.action">
                                    <trial-steps
                                        :team-size="selectedValues.team_size"
                                        :form="currentForm"
                                        :step="currentForm.action"
                                        :warning="specialSteps.warning"
                                        @email-update="emailUpdate"
                                    ></trial-steps>
                                </template>
                                <template v-else-if="currentForm.choicesClass === 'button-selector-with-icon'">
                                    <onboarding-option-button
                                        v-for="choice in currentForm.choices"
                                        :key="choice.value"
                                        :is-selected="isChoiceSelected(choice.value)"
                                        :label="choice.label"
                                        :icon-class="choice.icon"
                                        @click="selectChoice(choice)"
                                    ></onboarding-option-button>
                                </template>
                                <template v-else>
                                    <div :class="currentForm.choicesClass === 'button-selector-rounded-inline' ? 'buttons' : 'is-flex flex-col items-start'">
                                        <button
                                            v-for="choice in currentForm.choices"
                                            :key="choice.value"
                                            class="button button-option is-white py-6 has-text-weight-bold mb-4 shadow bg-gray-100"
                                            :class="{
                                                'is-hovered bg-sb-100 border-sb-200 text-blue-600': isChoiceSelected(choice.value)
                                            }"
                                            @click="selectChoice(choice)"
                                        >
                                            {{ choice.label }}
                                        </button>
                                    </div>
                                </template>
                            </div>
                            <div class="flex border-top p-4 md:p-8">
                                <div class="flex-1 my-auto">
                                    <a v-if="currentForm.skip" class="md:ml-6 my-auto sm:text-xs text-sm" @click="selectChoice(null)">Skip this question</a>
                                </div>
                                <div class="is-flex-mobile justify-center right-0">
                                    <button v-if="currentFormIndex > 0 && showBackButton" class="button is-medium is-outlined is-primary" @click="prevForm()">
                                        <slot name="back-button-text"></slot>
                                    </button>
                                    <a class="button is-medium is-primary" :disabled="isDisabled" @click="confirmChoice()">
                                        <slot name="confirm-button-text"></slot>
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="column is-4-tablet" :class="{ 'w-1/2': !isMobile }">
                        <side-info
                            :selected-value="selectedVal"
                            :special-steps="specialSteps"
                            :selected-image="selectedChoiceImage"
                            :image="currentForm.image"
                            :side-info="selectedChoiceInfo ? selectedChoiceInfo : currentForm.sideInfo"
                            :is-first="isFirstStep"
                            class="rounded-r"
                        ></side-info>
                    </div>
                </div>
            </div>
            <div v-if="!isMobile" class="paginator relative is-flex justify-center flex-grow-0">
                <span v-for="page in forms.length" :key="page" class="has-text-white page-selector" :class="{ 'has-text-black-bis': page - 1 === currentFormIndex }">&bull;</span>
            </div>
        </div>
    </div>
</template>

<script>
import { mapGetters, mapState } from 'vuex';

import { GENERIC_NOTIFICATION_ERROR_MESSAGE } from '../../constants/texts';
import { TEAM_SIZE } from './form_data';
import OnboardingOptionButton from './option_button.vue';
import PersonalStep from './personal_step.vue';
import SideInfo from './side_info.vue';
import TrialSteps from './trial_steps.vue';

export default {
    name: 'MultiForm',
    components: { OnboardingOptionButton, TrialSteps, SideInfo, PersonalStep },
    props: {
        forms: {
            type: Array,
            default: () => {
                return [];
            }
        },
        steps: {
            type: Object,
            required: true
        },
        selectedValues: {
            type: Object,
            required: true
        },
        whileOnboarding: {
            type: Boolean,
            default: true
        }
    },
    data() {
        return {
            currentFormIndex: 0,
            specialSteps: { demo: false, addTeam: false, warning: false, mobile: false },
            personalInfo: {},
            emails: [],
            selectedVal: '',
            selectedChoiceImage: null,
            selectedChoiceInfo: null,
            teamSizeLabel: '',
            TEAM_SIZE
        };
    },
    computed: {
        ...mapGetters(['isMobile']),
        ...mapGetters('batch', ['onboardingBatch']),
        ...mapState('user', ['user']),
        isTeamMember() {
            return this.$store.state.user.user.isTeamMember;
        },
        currentForm() {
            return this.forms[this.currentFormIndex];
        },
        isFirstStep() {
            return this.currentForm.field === this.steps.teamSize;
        },
        title() {
            if (!this.isFirstStep) {
                if (this.isMobile) return 'Set up your Email Meter account';
                return "Let's continue fine-tuning your account";
            }
            return 'Set up your Email Meter account';
        },
        subtitle() {
            if (!this.currentForm.subtitle) return `We’re loading your data (${Math.floor(this.onboardingBatch.progress)}%) while you can continue to personalize your experience`;
            else return this.currentForm.subtitle;
        },
        isTrial() {
            return this.$store.state.user.user.isTrial;
        },
        isDisabled() {
            if (this.steps.addTeam === this.currentForm.field) return !this.emails.length > 0;
            if (this.steps.mobileInfo === this.currentForm.field || this.steps.personal === this.currentForm.field) return false;
            return !this.selectedVal;
        },
        showBackButton() {
            if ((this.specialSteps.addTeam || this.isTeamMember) && this.steps.role === this.currentForm.field) return false;
            return true;
        }
    },
    beforeMount() {
        this.$bus.on(this.$bus.events.acceptInvitation, this.skipFirstStep);
    },
    beforeUnmount() {
        this.$bus.off(this.$bus.events.acceptInvitation, this.skipFirstStep);
    },
    mounted() {
        this.specialSteps.mobile = this.isMobile;
    },
    methods: {
        skipFirstStep() {
            this.selectedVal = '1';
            this.confirmChoice();
        },
        test() {
            window.location = 'https://webforms.pipedrive.com/f/1yOj7DKaYAmMENW32tcFA3ASPBdIAniq6oiETAYm8SYWb3zXfrjEzSgY3TifytKXp';
        },
        isChoiceSelected(value) {
            return value === this.selectedVal;
        },
        setValue() {
            this.selectedVal = this.selectedValues[this.currentForm.field] ?? '';
            this.setSelectedImage(this.selectedVal);
        },
        prevForm() {
            this.currentFormIndex--;
            this.$nextTick(() => {
                this.checkStep(true);
                this.setValue();
            });
        },
        nextForm() {
            if (this.currentFormIndex === this.forms.length - 1) {
                this.$emit('form-dismissed', true);
            } else {
                this.selectedChoiceImage = null;
                this.selectedChoiceInfo = null;
                this.currentFormIndex++;
                this.$nextTick(() => {
                    this.setValue();
                    this.checkStep();
                });
            }
        },
        selectPersonalChoice(choice) {
            if (!choice) {
                this.nextForm();
            } else {
                this.personalInfo[choice.field] = choice.val;
            }
        },
        selectChoice(choice) {
            if (!choice) {
                this.nextForm();
            } else {
                this.setSelectedImage(choice.value);
                this.selectedChoiceInfo = choice.sideInfo ?? null;
                this.selectedVal = choice.value;
                this.specialSteps.warning = [TEAM_SIZE.enterprise, TEAM_SIZE.sharedMb].includes(choice.value);
                if (this.isMobile) this.teamSizeLabel = choice.label;
                if (this.isFirstStep && this.isTrial) {
                    this.specialSteps.demo = choice.demo;
                    this.specialSteps.addTeam = choice.team;
                }
            }
        },
        // eslint-disable-next-line complexity
        confirmChoice() {
            if (!this.isDisabled) {
                if (this.currentForm.field === this.steps.personal) this.$emit('form-selected-personal', this.personalInfo);
                if (this.currentForm.field !== this.steps.mobileInfo) this.$emit('form-selected-choice', this.currentForm.field, this.selectedVal);
                if (this.currentForm.field === this.steps.addTeam && this.emails) {
                    this.sendInvitations();
                }
                if (this.isFirstStep && this.selectedVal === TEAM_SIZE.sharedMb) window.open('https://www.emailmeter.com/cp/request-a-demo-shared-inbox ', '_blank');
                this.nextForm();
            }
        },
        checkStep(prev = false) {
            if (this.currentForm.action && !this.specialSteps[this.currentForm.action]) {
                if (prev) this.prevForm();
                else this.nextForm();
            }
        },
        emailUpdate(emails) {
            this.emails = emails;
        },
        setSelectedImage(value) {
            if (this.currentForm.choiceImages) this.selectedChoiceImage = this.currentForm.choiceImages[value];
            else this.selectedChoiceImage = null;
        },
        sendInvitations() {
            const team = this.$store.getters['team/firstTeam'];
            this.requestLoading = true;
            this.$store
                .dispatch('team/createInvitations', {
                    teamId: team.id,
                    emails: this.emails
                })
                .catch(() => {
                    this.$bus.emit(this.$bus.events.notification, {
                        notificationStatus: 'danger',
                        text: GENERIC_NOTIFICATION_ERROR_MESSAGE,
                        timeLapse: 0
                    });
                });
        }
    }
};
</script>

<style lang="scss" scoped>
@import '../../styles/mixins';
$gray-200: #f3f4f6;
$gray-300: #e7eaee;
$sb-200: #abd0fd;
$gray-100: #f9fafb;
.modal {
    &.is-large > .modal-content {
        overflow: visible !important;
    }

    &.is-medium > .modal-content {
        overflow: visible !important;
    }

    @include mobile {
        &.is-large > .modal-content {
            overflow: auto;
            max-height: none;
        }
    }
}

.page-selector {
    opacity: 0.6;
    font-size: 2.5rem;
}

#multi-form {
    @media only screen and (min-width: 768px) {
        height: 620px;
        width: 1000px;
    }
    box-shadow:
        0px 20px 25px rgba(0, 0, 0, 0.1),
        0px 10px 10px rgba(0, 0, 0, 0.04);
    .paginator {
        top: 24px;
        height: 0;
    }
}

.button-option:hover {
    background-color: white !important;
}

.modal-content {
    max-width: 1100px;
    width: 100%;
}

.modal-background {
    background-color: $gray-300;
}

.bg-gray-200 {
    background-color: $gray-200;
}

.bg-gray-100 {
    background-color: $gray-100;
}

.border-sb-200 {
    border: solid 1px $sb-200 !important;
}

.border-top {
    border-top: solid 1px $gray-300;
}

.border-bottom {
    border-bottom: solid 1px $gray-300;
}
.pipedriveWebForms {
    height: 800px;
}
</style>

<style lang="scss">
$sb-100: #ecf5fe;
.bg-sb-100 {
    background-color: $sb-100 !important;
}
</style>
