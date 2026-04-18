<template>
    <div>
        <img src="../../../../resources/static/images/icons/green_check.svg" />
        <p class="text-xl mb-0"><b>Great! Your CSV file is being preprared</b></p>
        <p class="text-xl mt-0 font-normal">It will be emailed to you shortly!</p>
        <div class="bg-gray-900 text-gray-200 p-4 flex rounded mt-10">
            <i class="em-icon info text-lg my-auto mx-4"></i>
            <span class="max-w-md mx-auto mb-0 text-left text-xs">
                <p class="mb-0 font-bold">Want to export up to 2 full years of data?</p>
                <p class="mt-0">Upgrade to Pro and get CSV exports for historical data!</p>
            </span>
            <button tag="button" to="/get-premium/select-product" class="button is-small is-transparent text-gray-200 font-bold my-auto" @click="$emit('close-modal')">Upgrade to {{ product }}</button>
        </div>
    </div>
</template>

<script>
import { mapGetters } from 'vuex';
export default {
    name: 'CsvExport',
    computed: {
        ...mapGetters('user', ['isTeam']),
        product() {
            return this.isTeam ? 'Teams' : 'Pro';
        }
    }
};
</script>
<style lang="scss" scoped>
.button {
    border: solid 1px white !important;
}
.bg-gray-900 {
    background-color: #1d1e20;
}
</style>
