<template>
    <div class="skeleton" :class="{ animated: animated }" :style="parentStyle"></div>
</template>

<script>
export default {
    name: 'Skeleton',
    props: {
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
    },
    computed: {
        parentStyle() {
            let result = '';
            if (this.x) result += `width: ${this.x}px;`;
            if (this.y) result += `height: ${this.y}px;`;
            return result;
        },
        loaderStyle() {
            let result = '';
            if (this.x) result += `width: ${this.y}px; height: ${this.y}px;`;
            return result;
        }
    }
};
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
