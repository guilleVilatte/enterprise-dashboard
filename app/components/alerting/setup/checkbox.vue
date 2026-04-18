<template>
    <div class="custom-checkbox border border-solid border-gray-50 cursor-pointer rounded" :class="{ 'checked': internalValue }" @click="onClick">
        <svg v-if="internalValue" width="20" height="20" viewBox="2 2 16 16" xmlns="http://www.w3.org/2000/svg">
            <path
                d="M8.00048 9.59L6.70048 8.3V8.29C6.50803 8.12743 6.26132 8.04349 6.00966 8.05496C5.758 8.06643 5.51994 8.17246 5.34307 8.35185C5.16621 8.53124 5.06356 8.77078 5.05567 9.02258C5.04777 9.27437 5.1352 9.51987 5.30048 9.71L7.30048 11.71C7.48741 11.8932 7.73873 11.9959 8.00048 11.9959C8.26223 11.9959 8.51355 11.8932 8.70048 11.71L12.7005 7.71C12.8658 7.51987 12.9532 7.27437 12.9453 7.02258C12.9374 6.77078 12.8347 6.53124 12.6579 6.35185C12.481 6.17246 12.243 6.06643 11.9913 6.05496C11.7396 6.04349 11.4929 6.12743 11.3005 6.29L8.00048 9.59Z"
                fill="#FFFFFF"
            ></path>
        </svg>
    </div>
</template>

<script>
export default {
    name: 'Checkbox',
    props: {
        value: {
            type: Boolean,
            default: true
        }
    },
    data() {
        return { internalValue: null };
    },
    watch: {
        value: {
            handler() {
                this.internalValue = this.value;
            },
            immediate: true
        }
    },
    methods: {
        onClick() {
            this.internalValue = !this.internalValue;
            this.$emit('input', this.internalValue);
        }
    }
};
</script>

<style lang="scss" scoped>
$size: 18px;
$active: #2e72f3;

.custom-checkbox {
    height: $size;
    width: $size;
    border-width: $size / 9;
    border-style: solid;
    border-radius: $size / 9;

    &.checked {
        border: none;
        background-color: $active;
    }
}
</style>
