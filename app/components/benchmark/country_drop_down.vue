<template>
    <drop-down :options="COUNTRIES" :placeholder="'Please select your country'" :selected="country" :active-search="true" @select="selectCountry"></drop-down>
</template>

<script>
import countryList from 'country-list';

import DropDown from '../base/drop_down.vue';

const COUNTRY_CODES = countryList.getNameList();
const COUNTRIES = countryList.getNames().sort();

export default {
    name: 'CountryDropdown',
    components: { DropDown },
    props: {
        currentCountry: {
            type: String,
            default: null
        }
    },
    data() {
        return {
            country: null,
            COUNTRIES
        };
    },
    mounted() {
        if (this.currentCountry) {
            const lowerCase = Object.keys(COUNTRY_CODES).find((k) => COUNTRY_CODES[k] === this.currentCountry);
            const properCase = COUNTRIES.find((country) => country.toLowerCase() === lowerCase);
            this.country = properCase;
        }
    },
    methods: {
        selectCountry(country) {
            this.country = country;
            this.$emit('select', COUNTRY_CODES[country.toLowerCase()]);
        }
    }
};
</script>
