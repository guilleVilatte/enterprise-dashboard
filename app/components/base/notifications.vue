<template>
    <div id="notification-group" class="notification-group" :style="`top: calc(var(--top-margin) + ${topMargin}rem + ${scroll}px)`">
        <notification-batch batch-type="premium"></notification-batch>
        <notification-batch batch-type="restore"></notification-batch>
        <notification v-for="notificationData in notificationsData" :key="notificationData.key" :notification-data="notificationData" @close="onClose"></notification>
    </div>
</template>

<script setup>
import { computed, getCurrentInstance, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { useStore } from 'vuex';

import PAGE_NAMES from '../../router/pages';
import Notification from '../notifications/notification.vue';
import NotificationBatch from '../notifications/notification_batch.vue';
import { NotificationData } from '../notifications/notification_data';

const DEFAULT_TIMELAPSE = 5000;

const store = useStore();
const route = useRoute();
const instance = getCurrentInstance();
const bus = instance?.proxy?.$bus;

const notificationsData = ref([]);
const scroll = ref(0);
const user = computed(() => store.state.user.user);

const topMargin = computed(() => {
    let routeName = route?.name;
    if (!routeName) {
        routeName = route?.matched?.find(({ name }) => name)?.name;
    }
    if (routeName && [PAGE_NAMES.report, PAGE_NAMES.settings].includes(routeName) && !user.value?.isTrial) {
        return 3;
    } else {
        return 0;
    }
});

function onNotification(data) {
    const notificationData = new NotificationData(data);
    notificationsData.value.push(notificationData);
    const timeLapse = data.timeLapse ?? DEFAULT_TIMELAPSE;
    if (timeLapse > 0) {
        setTimeout(() => {
            onClose(notificationData.key);
        }, timeLapse);
    }
}

function onClose(key) {
    notificationsData.value = notificationsData.value.filter((n) => n.key !== key);
}

function onScroll() {
    scroll.value = document.documentElement.scrollTop * 0.7;
}

onMounted(() => {
    bus?.on(bus.events.notification, onNotification);
    document.addEventListener('scroll', onScroll);
});

onBeforeUnmount(() => {
    bus?.off(bus.events.notification, onNotification);
    document.removeEventListener('scroll', onScroll);
});
</script>

<style lang="scss" scoped>
@import '../../styles/variables';
@import '../../styles/mixins';

.notification-group {
    height: 0;
    --top-margin: #{$navbar-height + 4.5rem};
    transition: top 0.25s;
    position: absolute;
    right: 1rem;
    z-index: 15;
    width: 456px;

    @include mobile {
        max-width: 90%;
        top: unset;
        bottom: 95px;
    }
}
</style>
