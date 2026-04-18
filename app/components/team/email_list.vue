<template>
    <div v-if="!isBatch" class="mt-4" :class="{ 'overflow-y-scroll w-full absolute': onboarding, 'hide-scroll': emails < 4 }">
        <p v-if="onboarding" class="text-xs">
            <b>TEAM MEMBERS ({{ emails.length }})</b>
        </p>
        <div v-for="(email, index) in emails" :key="index" class="notification bg-gray-300 break-words">
            <p class="mr-4 mb-0">{{ email }}</p>
            <a class="button is-small is-transparent" @click="removeEmail(index)">
                <span class="icon is-small">
                    <i class="em-icon cancel is-size-9"></i>
                </span>
            </a>
        </div>
    </div>
</template>

<script>
export default {
    props: {
        onboarding: {
            type: Boolean,
            default: false
        },
        isBatch: {
            type: Boolean,
            default: false
        },
        emails: {
            type: Array,
            default: null
        }
    },
    methods: {
        removeEmail(index) {
            this.$emit('remove-email', index);
        }
    }
};
</script>

<style lang="scss" scoped>
$sb-100: #ecf5fe;
$gray-300: #e7eaee;
$gray-100: #f9fafb;
$error-100: #fef5f6;
$error-100: #fef5f6;
.border {
    border: 1px solid #e7eaee !important;
}
.notification {
    margin-bottom: 1.25rem;
    padding: 0.75rem;

    &:not(:last-child) {
        margin-bottom: 0.5rem;
    }

    > .button {
        position: absolute;
        right: 0.45rem;
        top: 0.45rem;
    }
}

.input:focus {
    background-color: $sb-100 !important;
}

.bg-gray-300 {
    background-color: $gray-300;
}

.bg-gray-100 {
    background-color: $gray-100 !important;
}

.overflow-y-scroll {
    // height: 250px;
    height: 80%;
}

.hide-scroll {
    &::-webkit-scrollbar {
        display: none;
    }
}
.bg-error-100 {
    background-color: $error-100 !important;
}
</style>
