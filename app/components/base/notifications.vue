<template>
    <div id="notification-group" class="notification-group" :style="`top: calc(var(--top-margin) + ${topMargin}rem + ${scroll}px)`">
        <notification-batch batch-type="premium"></notification-batch>
        <notification-batch batch-type="restore"></notification-batch>
        <notification v-for="notificationData in notificationsData" :key="notificationData.key" :notification-data="notificationData" @close="onClose"></notification>
    </div>
</template>

<script>
import { mapState } from 'vuex';

import PAGE_NAMES from '../../router/pages';
import Notification from '../notifications/notification.vue';
import NotificationBatch from '../notifications/notification_batch.vue';
import { NotificationData } from '../notifications/notification_data';

const DEFAULT_TIMELAPSE = 5000;

export default {
    name: 'Notifications',
    components: { Notification, NotificationBatch },
    data() {
        return {
            notificationsData: [],
            scroll: 0
        };
    },
    computed: {
        ...mapState('user', ['user']),
        topMargin() {
            let routeName = this.$route?.name;
            if (!routeName) {
                routeName = this.$route?.matched?.find(({ name }) => name)?.name;
            }
            if (routeName && [PAGE_NAMES.report, PAGE_NAMES.settings].includes(routeName) && !this.user?.isTrial) {
                return 3;
            } else {
                return 0;
            }
        }
    },
    beforeMount() {
        this.$bus.on(this.$bus.events.notification, this.onNotification);
        document.addEventListener('scroll', () => {
            this.scroll = document.documentElement.scrollTop * 0.7;
        });
    },
    beforeUnmount() {
        this.$bus.off(this.$bus.events.notification, this.onNotification);
    },
    methods: {
        onNotification(data) {
            const notificationData = new NotificationData(data);
            this.notificationsData.push(notificationData);
            const timeLapse = data.timeLapse ?? DEFAULT_TIMELAPSE;
            if (timeLapse > 0) {
                setTimeout(() => {
                    this.onClose(notificationData.key);
                }, timeLapse);
            }
        },
        onClose(key) {
            this.notificationsData = this.notificationsData.filter((n) => n.key !== key);
        }
    }
};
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
