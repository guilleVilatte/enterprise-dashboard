<template>
    <div v-if="onboardingProfile" class="box" :class="{ 'mb-10': isMobile }">
        <level-setting icon="em-icon graph" title="Benchmarks" subtitle="To compare yourself or your team with benchmarks, we need your consent to anonymize and aggregate your data" class="is-mobile">
            <template #field>
                <div class="field">
                    <input id="benchmark" v-model="allowBenchmark" type="checkbox" name="benchmark" class="switch is-rounded is-primary" checked="checked" />
                    <label for="benchmark"></label>
                </div>
            </template>
        </level-setting>
        <div>
            <div v-for="(question, k) in QUESTIONS" :key="question.camelField" class="py-4 settings" :class="{ 'flex': !isMobile, 'hidden': k === FIELDS.workArea && !usedForWork }">
                <h6 class="title is-7 flex-1 my-auto" :class="{ 'mb-2': isMobile }">{{ question }}</h6>
                <drop-down
                    v-if="k !== FIELDS.country"
                    :options="getChoices(VALUES[k])"
                    :selected="getSelectedOpt(k)"
                    :field="question.field"
                    :placeholder="getFieldPlaceholder(k)"
                    @select="(val) => selectOption(val, VALUES[k], k)"
                ></drop-down>
                <country-drop-down v-else :current-country="currentCountry" @select="saveCountry"></country-drop-down>
            </div>
        </div>
        <div class="pt-6 settings text-center">
            <button class="button is-primary" :class="{ 'is-loading': saving }" :disabled="!saveEnabled" @click="saveSettings">Save</button>
        </div>
    </div>
</template>

<script>
import { mapGetters, mapState } from 'vuex';

import DropDown from '../../components/base/drop_down.vue';
import { FIELDS, QUESTIONS, VALUES } from '../onboarding/constants';
import LevelSetting from '../settings/level_setting';
import CountryDropDown from './country_drop_down.vue';

export default {
    name: 'BenchmarkSettings',
    components: { LevelSetting, DropDown, CountryDropDown },
    data() {
        return {
            allowBenchmark: false,
            profile: {
                companySize: null,
                industry: null,
                metricsToImprove: null,
                role: null,
                teamSize: null,
                country: null,
                use: null,
                workArea: null
            },
            saving: false,
            settings: null,
            QUESTIONS,
            VALUES,
            FIELDS
        };
    },
    computed: {
        ...mapState('user', ['user']),
        ...mapGetters('user', ['onboardingProfile']),
        ...mapGetters(['isMobile']),
        userConfig() {
            return this.user.config;
        },
        // eslint-disable-next-line complexity
        saveEnabled() {
            if (!this.onboardingProfile || this.saving) return false;
            return (
                this.allowBenchmark !== this.userConfig.allowExternalBenchmarking ||
                this.onboardingProfile.country !== this.profile.country ||
                this.onboardingProfile.industry !== this.profile.industry ||
                this.onboardingProfile.role !== this.profile.role ||
                this.onboardingProfile.companySize !== this.profile.companySize ||
                this.onboardingProfile.use !== this.profile.use ||
                this.onboardingProfile.workArea !== this.profile.workArea
            );
        },
        currentCountry() {
            return this.onboardingProfile?.country || null;
        },
        usedForWork() {
            return this.profile.use === VALUES.use[1].value;
        }
    },
    watch: {
        userConfig: {
            immediate: true,
            handler(newVal) {
                if (newVal) {
                    this.allowBenchmark = newVal.allowExternalBenchmarking;
                }
            }
        },
        onboardingProfile: {
            immediate: true,
            handler(newVal) {
                if (newVal) {
                    this.profile = Object.assign({}, newVal);
                }
            }
        }
    },
    methods: {
        getField(field) {
            if (field === FIELDS.use || field === FIELDS.workArea) return 'answer';
            return field.replace(/_/g, ' ');
        },
        camelize(str) {
            return String(str)?.replace(/[^a-zA-Z0-9]+(.)/g, (m, chr) => chr.toUpperCase());
        },
        saveSettings() {
            this.saving = true;
            this.$store
                .dispatch('user/updateOnboardingProfile', this.profile)
                .then(() => {
                    this.$store.dispatch('user/updateUserConfig', { 'allow_external_benchmarking': this.allowBenchmark }).then(() => {
                        this.saving = false;
                        this.$bus.emit(this.$bus.events.notification, {
                            notificationStatus: 'success',
                            text: 'Done! You’ve updated your benchmark settings successfully.'
                        });
                    });
                })
                .catch(() => {
                    this.saving = false;
                    this.$bus.emit(this.$bus.events.notification, {
                        notificationStatus: 'danger',
                        text: "We've encountered an error updating your Benchmarks, please try again or reach out to us via the chat bubble below"
                    });
                });
        },
        getChoices(options) {
            return options.map((m) => m.label);
        },
        selectOption(opt, choices, field) {
            const selection = choices.find((choice) => choice.label === opt);
            const camelField = this.camelize(field);
            this.profile[camelField] = selection.value;
        },
        saveCountry(val) {
            this.profile.country = val;
        },
        getSelectedOpt(field) {
            const val = this.profile[this.camelize(field)];
            if (val) return VALUES[field].find((opt) => opt.value === val)?.label;
            else return null;
        },
        getFieldPlaceholder(k) {
            return `Please select your ${this.getField(k)}`;
        }
    }
};
</script>

<style lang="scss" scoped>
@import '../../styles/variables';
@import '../../styles/mixins';

$gray-100: #f9fafb;
.settings {
    border-top: 1px solid $grey-lighter;
}

.drop-down {
    &:focus {
        outline: none;
    }
}

.bg-gray-100 {
    background-color: $gray-100;
}

.hide-style {
    -webkit-appearance: none !important;
}
</style>
