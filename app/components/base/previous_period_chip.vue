<template>
    <div v-if="typeof value === 'number'" class="previous-period-chip" :class="chipColor">
        <span class="chip-text">
            <i class="chip-arrow em-icon" :class="`${arrowColor} ${arrowValue}`"></i>
            {{ Math.abs(value) }} %
        </span>
    </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
    // eslint-disable-next-line vue/require-prop-types
    value: {
        required: true
    },
    inverseColor: {
        type: Boolean,
        default: false
    }
});

const isGood = computed(() => {
    let res = props.value > 0;
    if (props.inverseColor) res = !res;
    return res;
});

const arrowColor = computed(() => {
    if (props.value === 0) return 'has-background-grey-dark';
    return isGood.value ? 'has-background-success' : 'has-background-danger';
});

const chipColor = computed(() => {
    if (props.value === 0) return 'is-grey';
    return isGood.value > 0 ? 'is-success' : 'is-danger';
});

const arrowValue = computed(() => {
    if (props.value === 0) return 'same';
    return props.value > 0 ? 'arrow-up' : 'arrow-down';
});
</script>

<style lang="scss" scoped>
@import '../../styles/variables';
@import '../../styles/mixins';

.previous-period-chip {
    border-radius: 20px;
    font-size: 0.7rem;
    min-height: 28px;
    padding-right: 10px;
    color: rgba(0, 0, 0, 0.7);
    margin-right: auto;
    margin-left: auto;
    display: inline-block;
}

.chip-text {
    display: -webkit-box;
    display: -ms-flexbox;
    display: flex;
    -webkit-box-align: center;
    -ms-flex-align: center;
    align-items: center;
    -webkit-box-pack: center;
    -ms-flex-pack: center;
    justify-content: center;
    margin-left: 10px;
    font-weight: bold;
}

.chip-arrow {
    width: 24px;
    height: 24px;
    position: relative;
    display: block;
    margin: 2px 0;
    -webkit-transform: translate(-8px);
    transform: translate(-8px);
    display: -webkit-box;
    display: -ms-flexbox;
    display: flex;
    -webkit-box-align: center;
    -ms-flex-align: center;
    align-items: center;
    -webkit-box-pack: center;
    -ms-flex-pack: center;
    justify-content: center;
    border-radius: 50%;
    color: $white;
}

.is-success {
    background-color: rgba($success, 0.2);
    color: $success;
}

.is-grey {
    background-color: rgba($grey-dark, 0.2);
    color: $grey-darker;
}

.is-danger {
    background-color: rgba($danger, 0.1);
    color: $danger;
}
</style>
