<template>
    <button
        class="button is-fullwidth bg-gray-100 has-text-weight-bold has-text-darker mb-4 shadow justify-start"
        :class="{
            'is-hovered bg-sb-100 border-sb-200 text-blue-600': isSelected
        }"
        @click="$emit('click')"
    >
        <!-- <span class="icon" :class="iconClass"></span> -->
        <img class="mr-6" width="" :src="getImgUrl(iconClass)" />
        <span class="break-words">{{ label }}</span>
    </button>
</template>

<script>
import { basenameSvgUrlMap } from '../../utils/vite_glob_svg';

const images = basenameSvgUrlMap(
    import.meta.glob('../../../resources/static/images/onboarding/icons/*.svg', {
        eager: true,
        query: '?url',
        import: 'default'
    })
);
const imagesHover = basenameSvgUrlMap(
    import.meta.glob('../../../resources/static/images/onboarding/icons/hover/*.svg', {
        eager: true,
        query: '?url',
        import: 'default'
    })
);

export default {
    name: 'OnboardingOptionButton',
    props: {
        isSelected: {
            type: Boolean,
            default: false
        },
        label: {
            type: String,
            required: true
        },
        iconClass: {
            type: String,
            required: true
        }
    },
    methods: {
        getImgUrl(pic) {
            if (this.isSelected) return imagesHover[pic];
            else return images[pic];
        }
    }
};
</script>

<style lang="scss" scoped>
$gray-100: #f9fafb;
$sb-100: #ecf5fe;
$sb-200: #abd0fd;
$gray-900: #1d1e20;
.button {
    height: 4.5rem;
    padding-top: 0;
    padding-bottom: 0;
    color: $gray-900;

    .icon {
        height: 4.5rem;
        width: 4.5rem;
        margin-right: 3rem;
    }

    &:hover {
        background-color: white !important;
    }
}

.bg-gray-100 {
    background-color: $gray-100;
}
</style>
