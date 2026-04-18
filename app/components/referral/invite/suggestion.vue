<template>
    <div v-if="!empty" class="is-flex py-2" :class="{ 'suggestion': hasSeparator }">
        <div class="flex-1 is-flex flex-col justify-center mr-3 overflow-hidden pl-3">
            <h2 class="has-text-weight-bold truncate is-size-9">{{ name || email }}</h2>
            <h3 v-if="name" class="is-size-9 has-text-grey-darker truncate">{{ email }}</h3>
        </div>
        <animated-button class="button invite-button self-center rounded mr-3 pl-4 pr-4" :class="{ 'is-small': isSmall }" text="Invite" @click="invite"></animated-button>
        <a v-if="!widget" class="button is-transparent has-text-primary self-center" @click="$emit('remove-suggestion')">
            <span class="icon">
                <i class="em-icon cancel"></i>
            </span>
        </a>
    </div>
    <span v-else></span>
</template>

<script>
import AnimatedButton from './animated_button';
export default {
    name: 'Suggestion',
    components: { AnimatedButton },
    props: {
        isSmall: {
            type: Boolean,
            default: false
        },
        empty: {
            type: Boolean,
            default: false
        },
        name: {
            type: String,
            default: ''
        },
        email: {
            type: String,
            required: true
        },
        widget: {
            type: Boolean,
            default: false
        },
        hasSeparator: {
            type: Boolean,
            default: true
        }
    },
    data() {
        return {
            confetti: false
        };
    },
    methods: {
        invite() {
            setTimeout(() => {
                this.$emit('send-invitation');
            }, 500);
        }
    }
};
</script>
<style lang="scss" scoped>
.suggestion {
    box-shadow: inset 0 -1px 0 #00000016;
}
</style>
