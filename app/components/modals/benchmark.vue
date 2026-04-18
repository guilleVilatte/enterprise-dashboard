<template>
    <div class="has-background-white py-6 px-2 rounded text-center">
        <p class="text-2xl mb-0 font-bold">
            <b>{{ title }}</b>
        </p>
        <p class="text-xl my-0 font-normal max-w-md mx-auto">{{ subOne }}</p>
        <p class="text-xl font-normal max-w-md mx-auto mb-4">{{ subTwo }}</p>
        <router-link tag="button" to="/settings/benchmarking" class="button is-primary" @click.native="$emit('close')">Go To Settings</router-link>
    </div>
</template>

<script>
import { mapGetters } from 'vuex';

import ModalMixin from '../modals/mixins/modal_mixin';
export default {
    name: 'BenchmarkModal',
    mixins: [ModalMixin],
    computed: {
        ...mapGetters('user', ['isTeam']),
        product() {
            return this.isTeam ? 'Teams' : 'Pro';
        },
        category() {
            return this.modalData.category;
        },
        title() {
            if (this.category) return 'Which Benchmarks should we show you?';
            else return 'Benchmarks needs to be activated';
        },
        subOne() {
            if (this.category) return 'We need to know who to compare you to!';
            else return 'To compare yourself or your team, we need your consent to anonymize and aggregate your data';
        },
        subTwo() {
            if (this.category) return 'Please choose your categories in Settings';
            else return '';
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
