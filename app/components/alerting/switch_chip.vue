<template>
    <div class="flex mt-1 ml-5 switch">
        <p class="is-size-8 mr-2" :class="!isOn ? 'has-text-grey-darker' : 'has-text-grey'">OFF</p>
        <div class="chip has-background-primary">
            <div class="circle has-background-white cursor-pointer" :class="{ 'move-right': isOn }"></div>
        </div>
        <p class="is-size-8 ml-2" :class="isOn ? 'has-text-grey-darker' : 'has-text-grey'">ON</p>
    </div>
</template>

<script>
export default {
    props: {
        isOn: {
            type: Boolean,
            default: null
        }
    }
};
</script>

<style lang="scss" scoped>
.chip {
    width: 28px;
    border-radius: 24px;
    height: 18px;
    padding: 1.75px;

    > .circle {
        width: 14px;
        height: 14px;
        background: lightblue;
        border-radius: 50%;
    }
}

.move-right {
    float: right !important;
}
</style>
