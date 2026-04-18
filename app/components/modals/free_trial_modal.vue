<template>
    <div class="text-center w-full p-2 pt-12">
        <csv-export @close-modal="close"></csv-export>
    </div>
</template>

<script>
import PAGE_NAMES from '../../router/pages';
import ModalMixin from './mixins/modal_mixin';
import CsvExport from './trial/csv_export.vue';
export default {
    name: 'FreeTrialModal',
    components: { CsvExport },
    mixins: [ModalMixin],
    methods: {
        close() {
            this.$router.push({ name: PAGE_NAMES.getPremium, params: { step: 'select-product' } });
            this.closeModal();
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
