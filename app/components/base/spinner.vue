<template>
    <div v-once class="spinner"></div>
</template>

<style lang="scss" scoped>
@import '../../styles/variables';
@import '../../styles/mixins';

.spinner {
    @include loader;
    border: 2px solid $secondary;
    border-right-color: transparent;
    border-top-color: transparent;
    animation-duration: 1s;
    width: 3em;
    height: 3em;
}
</style>
