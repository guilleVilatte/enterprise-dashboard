<template>
    <div class="h-full flex flex-col">
        <div>
            <p class="has-text-weight-bold">{{ name }}</p>
        </div>
        <div class="is-size-9 border-bottom has-text-grey flex">
            <p class="-mb-1px mt-2 mr-2 cursor-pointer" :class="{ 'border-bottom-active has-text-weight-bold has-text-grey-dark': openSteps }">Steps</p>
        </div>
        <alert-steps v-if="openSteps" :custom-metric="customMetric" :current-alert="alert" :metric-alerts="metricAlerts" @close-detail="closeDetail"></alert-steps>
    </div>
</template>

<script>
import AlertSteps from './steps.vue';
export default {
    name: 'AlertDetail',
    components: { AlertSteps },
    props: {
        customMetric: {
            type: Object,
            default: null
        },
        alert: {
            type: Object,
            default: null
        },
        metricAlerts: {
            type: Array,
            default: null
        }
    },
    data() {
        return {
            openSteps: true
        };
    },
    computed: {
        name() {
            return this.alert.id ? this.alert.name[0].toUpperCase() + this.alert.name.slice(1) : 'New Notification';
        }
    },
    methods: {
        closeDetail(createAnother) {
            if (!createAnother) this.$emit('new-alert');
            else this.$emit('close-detail');
        }
    }
};
</script>

<style scoped>
.border-bottom {
    border-bottom: solid 1px #e7eaee;
}

.border-bottom-active {
    border-bottom: solid 1px #7b838e;
}
.border {
    border: 1px solid #e7eaee;
}
</style>
