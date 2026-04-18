<template>
    <div class="z-10 absolute w-full h-full top-0 left-0 cursor-default" @click.self="goBack()">
        <div class="sticky has-background-white mx-auto my-auto p-6 shadow-2xl has-text-grey-darker rounded border" :class="!isMobileOrTablet ? 'confirmation' : 'mobile-confirmation'">
            <p>{{ title }}</p>
            <p class="mt-6">{{ subtitle }}</p>
            <span class="flex mt-10 has-text-weight-bold">
                <button class="button is-white has-text-black ml-auto px-4 mr-2" @click="goBack()">Cancel</button>
                <button class="button has-background-danger has-text-white" @click="deleteMetric()">Delete</button>
            </span>
        </div>
    </div>
</template>

<script>
import { mapGetters } from 'vuex';
export default {
    name: 'DeleteConfirmation',
    props: {
        title: {
            type: String,
            required: true
        },
        subtitle: {
            type: String,
            required: true
        }
    },
    computed: {
        ...mapGetters(['isMobileOrTablet'])
    },
    methods: {
        deleteMetric() {
            this.$emit('confirm');
            this.goBack();
        },
        goBack() {
            this.$emit('close-confirm');
        }
    }
};
</script>

<style>
.confirmation {
    width: 600px !important;
    top: 35%;
}
.mobile-confirmation {
    width: 80%;
    top: 28%;
}
</style>
