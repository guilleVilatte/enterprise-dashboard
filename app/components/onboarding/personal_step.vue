<template>
    <div class="px-6 h-full">
        <p>Where do you live?</p>
        <country-drop-down :current-country="currentCountry" class="mb-4" @select="selectCountry"></country-drop-down>
        <p>Is this account personal or used for work?</p>
        <button
            v-for="choice in firstChoices"
            :key="choice.value"
            class="button button-option is-white py-6 has-text-weight-bold mb-4 shadow bg-gray-100 mr-2 hover:text-blue-600"
            :class="{
                'is-hovered bg-sb-100 border-sb-200 text-blue-600': info[BENCHMARKS_CAT.use] === choice
            }"
            @click="emitChange(BENCHMARKS_CAT.use, choice)"
        >
            {{ choice.label }}
        </button>
        <div v-if="info[BENCHMARKS_CAT.use] && info[BENCHMARKS_CAT.use].value === 'work'">
            <p>Who do you communicate with the most?</p>
            <button
                v-for="choice in secondChoices"
                :key="choice.value"
                class="button button-option is-white py-6 has-text-weight-bold mb-4 shadow bg-gray-100 mr-2 hover:text-blue-600"
                :class="{
                    'is-hovered bg-sb-100 border-sb-200 text-blue-600': info[BENCHMARKS_CAT.workArea] === choice
                }"
                @click="emitChange(BENCHMARKS_CAT.workArea, choice)"
            >
                {{ choice.label }}
            </button>
        </div>
    </div>
</template>

<script>
import { mapGetters } from 'vuex';

import { BENCHMARKS_CAT } from '../../constants/benchmarks';
import CountryDropDown from '../benchmark/country_drop_down.vue';
import { VALUES } from '../onboarding/constants';

export default {
    name: 'OnboardingPersonalStep',
    components: { CountryDropDown },
    props: {
        currentValues: {
            type: Object,
            default: null
        }
    },
    data() {
        return {
            info: { [BENCHMARKS_CAT.use]: null, [BENCHMARKS_CAT.county]: null, [BENCHMARKS_CAT.workArea]: null },
            country: null,
            BENCHMARKS_CAT
        };
    },
    computed: {
        ...mapGetters('user', ['onboardingProfile']),
        firstChoices() {
            return VALUES.use;
        },
        secondChoices() {
            return VALUES.workArea;
        },
        currentCountry() {
            return this.onboardingProfile?.country || null;
        }
    },
    mounted() {
        if (this.currentValues?.use) {
            const val = this.firstChoices.find((v) => v.value === this.currentValues.use);
            this.info[BENCHMARKS_CAT.use] = val;
        }
    },
    methods: {
        selectCountry(countryCode) {
            this.emitChange(BENCHMARKS_CAT.country, countryCode);
        },
        emitChange(field, val) {
            this.info[field] = val;
            const data = { field: field, val: val.value ?? val };
            this.$emit('select-personal', data);
        }
    }
};
</script>
