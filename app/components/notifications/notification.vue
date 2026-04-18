<template>
    <div class="notification shadow" :class="notificationData.notificationCssClass">
        <div class="columns is-vcentered is-mobile">
            <div v-if="notificationData.hasIcon" class="column is-narrow pr-1">
                <span class="icon h-full">
                    <i class="em-icon is-size-4 p-2" :class="`notification-${notificationData.notificationStatus}-${notificationData.iconType}`"></i>
                </span>
            </div>
            <div class="column">
                <div>
                    <span v-if="notificationData.title" class="has-text-weight-bold">{{ notificationData.title }}</span>
                </div>
                <div v-if="!notificationData.isHtml">
                    <span class="mb-0">{{ notificationData.text }}</span>
                </div>
                <div v-else>
                    <!-- eslint-disable-next-line vue/no-v-html -->
                    <p><span v-html="notificationData.text"></span></p>
                </div>
            </div>
            <div v-if="notificationData.hasClose" class="column is-narrow">
                <button class="delete" @click="$emit('close', notificationData.key)"></button>
            </div>
        </div>
        <slot name="bottom"></slot>
    </div>
</template>

<script>
import notificationMixin from './mixins';

export default {
    name: 'Notification',
    mixins: [notificationMixin]
};
</script>

<style lang="scss" scoped>
@import '../../styles/variables';
@import '../../styles/mixins';

@keyframes slideInFromRight {
    0% {
        right: -500px;
    }
    100% {
        right: 0;
    }
}

.notification {
    padding: 16px 16px 18px 16px;
    animation: 0.5s cubic-bezier(0, 0, 0.18, 1) 0s 1 slideInFromRight;
}

.is-warning .delete {
    &::before,
    &::after {
        background-color: $black;
    }
}

.delete {
    background-color: rgba(55, 55, 55, 0.05);
    min-height: 16px;
    min-width: 16px;
    height: 16px;
    width: 16px;
    @include mobile {
        min-height: 24px;
        min-width: 24px;
        height: 24px;
        width: 24px;
    }

    &::after {
        height: 80%;
        width: 1px;
    }
    &::before {
        height: 1px;
        width: 80%;
    }
}
</style>
