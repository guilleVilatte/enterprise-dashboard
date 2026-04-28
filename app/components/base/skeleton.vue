<template>
    <div class="skeleton" :class="{ animated: animated }" :style="parentStyle"></div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
    x: {
        type: Number,
        default: null
    },
    y: {
        type: Number,
        default: null
    },
    animated: {
        type: Boolean,
        default: true
    }
});

const parentStyle = computed(() => {
    let result = '';
    if (props.x) result += `width: ${props.x}px;`;
    if (props.y) result += `height: ${props.y}px;`;
    return result;
});
</script>

<style lang="scss" scoped>
$gray-300: #e7eaee;

@keyframes aniHorizontal {
    0% {
        background-position: -100% 0;
    }

    100% {
        background-position: 100% 0;
    }
}

.skeleton {
    background-color: $gray-300;
    @apply rounded-md relative overflow-hidden;

    &.animated::before {
        content: '';
        height: 100%;
        width: 200px;
        position: absolute;
        animation-name: aniHorizontal;
        animation-duration: 3.5s;
        animation-timing-function: linear;
        animation-iteration-count: infinite;
        background: linear-gradient(to right, #0000 30%, #00000007 50%, #0000 70%);
        background-size: 50%;
    }
}
</style>
