<template>
    <div v-if="!$store.getters.isMobileOrTablet" id="report-navigation" class="mb-0 ml-3">
        <ul>
            <navegation-button v-for="button in buttons" :key="button.title" :button="button"></navegation-button>
        </ul>
    </div>
</template>

<script>
import NavegationButton from './navegation_button.vue';

export default {
    components: { NavegationButton },
    data() {
        return {
            buttons: [
                { path: this.$em.constants.PAGE_PATHS.monthly, title: 'Monthly' },
                { path: this.$em.constants.PAGE_PATHS.weekly, title: 'Weekly' },
                { path: this.$em.constants.PAGE_PATHS.custom, title: 'Custom Dates' }
            ]
        };
    }
};
</script>
<style lang="scss" scoped>
#report-navigation {
    box-shadow: 0px 1px 0px #efefef;
}
</style>
