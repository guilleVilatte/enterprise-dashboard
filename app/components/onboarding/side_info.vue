<template>
    <div v-if="!isMobile" id="side-info" class="h-full bg-white">
        <div class="is-flex flex-col items-center rounded-tr image-area relative p-2 overflow-hidden" :class="grayBackground ? 'bg-gray-400' : 'bg-white'">
            <transition name="fade">
                <img
                    :key="getImage"
                    :src="getImage"
                    :height="specialSteps.warning && isFirst ? '500' : '360'"
                    class="mx-auto mt-1 mb-2 rounded-t"
                    alt="Hint picture"
                    :class="{ 'bg-white': !specialSteps.warning || isFirst, 'bg-gray-400': getImage.includes('team_view') || getImage.includes('email_volume') }"
                />
            </transition>
            <transition name="fade">
                <warning v-if="specialSteps.warning && isFirst" :key="getImage" class="warning bottom-2 absolute" :selected-value="selectedValue"></warning>
            </transition>
        </div>
        <div class="flex-1 p-6 text-sm bg-white rounded-br">
            <div v-if="sideInfo" class="my-auto">
                <p class="text-gray-700 font-bold">{{ sideInfo.title }}</p>
                <p class="is-size-8 max-w-lg text-gray-600">{{ sideInfo.subtitle }}</p>
            </div>
        </div>
    </div>
</template>

<script>
import { mapGetters } from 'vuex';

import emailVolumeImg from '../../../resources/static/images/onboarding/images/email_volume.png';
import { basenameSvgUrlMap } from '../../utils/vite_glob_svg';

const images = basenameSvgUrlMap(
    import.meta.glob('../../../resources/static/images/onboarding/images/*.svg', {
        eager: true,
        query: '?url',
        import: 'default'
    })
);
import teamViewImg from '../../../resources/static/images/onboarding/images/team_view.png';
import Warning from '../onboarding/trial/warning.vue';

export default {
    name: 'SideInfo',
    components: { Warning },
    props: {
        specialSteps: {
            type: Object,
            required: true
        },
        selectedValue: {
            type: String,
            default: null
        },
        sideInfo: {
            type: Object,
            default: null
        },
        image: {
            type: String,
            required: true
        },
        selectedImage: {
            type: String,
            default: null
        },
        isFirst: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            selected: 0
        };
    },
    computed: {
        ...mapGetters(['isMobile']),
        getImage() {
            const img = this.selectedImage ?? this.image;
            if (img === 'team_view') return teamViewImg;
            else if (img === 'email_volume') return emailVolumeImg;
            else return images[img];
        },
        grayBackground() {
            if (this.getImage.includes('team_view') || this.getImage.includes('email_volume')) return true;
            return false;
        }
    },
    methods: {
        change() {
            this.selected = Math.floor(Math.random() * (this.options.length - 1 - 0 + 1)) + 0;
        }
    }
};
</script>

<style lang="scss" scoped>
.bg-gray-400 {
    background: #d0d5dd !important;
}

.bg-white {
    background-color: white !important;
}

.warning {
    width: 96%;
}
.fade-enter-active {
    transition: opacity 0.5s ease-in-out;
}

.fade-enter-to {
    opacity: 1;
}

.fade-enter {
    opacity: 0;
}

.image-area {
    height: 483px;
    max-height: 483px;
}
</style>
