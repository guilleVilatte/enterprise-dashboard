<template>
    <div class="product-pill" :class="{ [type]: true, animated: animated }" @click="$emit('click', $event)">
        <span>
            <slot></slot>
        </span>
    </div>
</template>

<script>
export default {
    name: 'Pill',
    props: {
        type: {
            type: String,
            required: true
        },
        animated: {
            type: Boolean,
            default: true
        }
    }
};
</script>

<style lang="scss" scoped>
$premium: #ffd41a;
$premium-text: #4a3c00;
$premium-500: #ffec3d;
$premium-500-text: #000;
$sb-200: #abd0fd;
$sb-300: #81b3fb;
$sb-500: #2e72f3;
$sb-600: #2157d0;
$gray-100: #f9fafb;
$success-500: #00a34c;
$green-light: #d7f5e8;

.product-pill {
    letter-spacing: 0.08em;
    font-size: 10px;
    line-height: 1.5999999;
    transition: all 0.5s ease-in-out;
    @apply flex h-fit rounded-md font-inter font-semibold px-1 cursor-default;

    &.animated {
        @apply cursor-pointer;
    }
}

.trial,
.premium {
    background-color: $premium;
    color: $premium-text;

    &.animated:hover {
        background-color: $premium-500;
        color: $premium-500-text;
    }
}

.basic,
.trialTeam,
.team {
    border-width: 1px;
    border-style: solid;
    border-color: $sb-200;
    color: $sb-500;

    &.animated:hover {
        border-color: $sb-300;
        color: $sb-600;
        background-color: $gray-100;
    }
}

.example {
    background-color: $green-light;
    color: $success-500;
    width: 109px;
}
</style>
