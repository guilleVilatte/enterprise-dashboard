<template>
    <div id="alerting-notifications">
        <div v-if="createAlert" class="pt-2 p-6 notifications-box">
            <a class="em-icon chevron-left text-gray-500 mr-2 mt-1 is-size-9 has-text-grey-dark cursor-pointer leading-none" @click="goBack"><p class="ml-2 p1">Back</p></a>
            <alert-detail
                :custom-metric="customMetric"
                :alert="selectedAlert"
                :metric-alerts="metricAlerts"
                :selected-period="selectedPeriod"
                @close-detail="goBack"
                @new-alert="newAlert"
            ></alert-detail>
        </div>
        <div v-else>
            <div class="border-bottom py-4 px-6 flex">
                <p class="has-text-weight-bold is-size-7 flex-1 leading-loose mb-0">
                    Notifications
                    <metric-tooltip
                        :description="
                            'Keep informed of the most important aspects of your email behaviour by setting Notifications. Combine them with Advanced Filters and Custom Metrics for complete control of what you are alerted about.'
                        "
                        :is-bottom="false"
                        :help-link="'https://help.emailmeter.com/en/article/custom-metrics-notifications-1kyuq0g'"
                        class="has-text-weight-normal leading-normal has-text-centered ml-2"
                    ></metric-tooltip>
                </p>
                <a v-if="metricAlerts.length && !isMobileOrTablet" class="float-right is-size-9 leading-loose pt-1 new-alert has-text-weight-semibold" @click="newAlert">+ New notification</a>
            </div>
            <div v-if="!metricAlerts.length || isMobileOrTablet" class="p-6 has-text-centered alert-area">
                <span v-if="!isMobileOrTablet">
                    <p class="is-size-8 has-text-grey-dark has-text-left">Create alerts or goals and receive notifications when they are met</p>
                    <img class="m-8" width="250px" src="../../../resources/static/images/illustration_alerting.svg" />
                    <button class="button is-primary has-background-sb-500 has-text-weight-bold ml-auto mt-8" @click="newAlert">Create a Notification</button>
                </span>
                <span v-else>
                    <p class="is-size-8 has-text-grey-dark has-text-left">Notifications are only accessible from a desktop browser.</p>
                    <img class="m-8" width="250px" src="../../../resources/static/images/illustration_alerting_mobile.svg" />
                </span>
            </div>
            <div v-else class="p-4 alert-area overflow-y-scroll">
                <div v-for="(alert, index) in metricAlerts" :key="alert.name" class="border p-4 has-text-weight-bold flex rounded mb-3 cursor-pointer" :class="`color-circle-${colorIndex(index)}`">
                    <svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg" class="mt-1 mr-3">
                        <circle cx="10" cy="10" r="10" fill-opacity="0.4"></circle>
                        <circle cx="10" cy="10" r="5" stroke="white" stroke-width="2"></circle>
                    </svg>
                    <p class="m-0 alert-name leading-loose flex-1" @click.self="editAlert(alert)">{{ cutAlertName(alert.name) }}</p>
                    <a class="em-icon chevron-down has-text-grey-darker mt-2 ml-4" @click="openAlertMenu(index)"></a>
                    <div class="relative">
                        <div v-click-outside="closeAlertMenu(index)" class="absolute notification-menu">
                            <notification-menu v-if="alertMenuOpenList[index]" @duplicate="onNofiticationDuplicate(index)" @delete="$set(showDeleteModalList, index, true)"></notification-menu>
                        </div>
                    </div>
                    <delete-confirmation
                        v-if="showDeleteModalList[index]"
                        :title="`Are you sure you want to delete ${alert.name}?`"
                        :subtitle="'All the accompanying configurations for this Notification will also be permanently deleted.'"
                        @confirm="onNofiticationDelete(index)"
                        @close-confirm="$set(showDeleteModalList, index, false)"
                    ></delete-confirmation>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import dayjs from 'dayjs';
import ClickOutside from 'vue-click-outside';
import { mapGetters, mapState } from 'vuex';

import { Alert, getDuplicatedName } from '../../api/parsers/alerting_parser';
import MetricTooltip from '../report/metrics/metric_tooltip.vue';
import DeleteConfirmation from './modals/delete_confirmation.vue';
import NotificationMenu from './notification_menu.vue';
import AlertDetail from './notifications/alert_detail.vue';

export default {
    name: 'Notifications',
    components: { AlertDetail, DeleteConfirmation, NotificationMenu, MetricTooltip },
    directives: { ClickOutside },
    props: {
        customMetric: {
            type: Object,
            default: null
        },
        selectedPeriod: {
            type: Number,
            default: null
        }
    },
    data() {
        return {
            createAlert: false,
            selectedAlert: null,
            alertMenuOpenList: null,
            showDeleteModalList: null
        };
    },
    computed: {
        ...mapState('alerting', ['alerts']),
        ...mapGetters(['isMobileOrTablet']),
        metricAlerts() {
            const alerts = this.customMetric.getAlerts(this.alerts);
            return alerts.sort((a, b) => (dayjs(a.created).isAfter(dayjs(b.created)) ? 1 : -1));
        }
    },
    beforeMount() {
        this.alertMenuOpenList = new Array(this.metricAlerts.length).fill(false);
        this.showDeleteModalList = new Array(this.metricAlerts.length).fill(false);
    },
    methods: {
        editAlert(alert) {
            window.dataLayer.push({
                event: 'editCustomMetricNotification'
            });
            this.selectedAlert = alert;
            this.createAlert = true;
        },
        newAlert() {
            if (this.alerts.length === 50) {
                this.$bus.emit(this.$bus.events.notification, {
                    notificationStatus: 'warning',
                    text: `You’ve reached the maximum number of Notifications.
                        Please delete an older one before creating more. Need more Notifications? We’d love to hear from you.
                         You can get in touch using the chat bubble below or by emailing us here: hello@emailmeter.com`,
                    timeLapse: 0
                });
            } else {
                window.dataLayer.push({
                    event: 'newCustomMetricNotification'
                });
                this.selectedAlert = new Alert({
                    'id': null,
                    'customMetricId': this.customMetric.id,
                    'name': null,
                    'triggerValue': null,
                    'triggerOperator': null,
                    'windowInSeconds': this.selectedPeriod,
                    'isActive': true,
                    'created': null
                });

                this.createAlert = true;
            }
        },
        goBack() {
            this.createAlert = false;
            this.selectedAlert = null;
        },
        cutAlertName(name) {
            if (name) {
                if (name.length < 25) return name;
                else return `${name.slice(0, 25 - name.length)}...`;
            }
        },
        openAlertMenu(index) {
            setTimeout(() => {
                const oldIndexValue = this.alertMenuOpenList[index];
                const newValue = new Array(this.metricAlerts.length).fill(false);
                newValue[index] = !oldIndexValue;
                this.alertMenuOpenList = newValue;
            }, 1);
        },
        closeAlertMenu(index) {
            return () => {
                if (this.alertMenuOpenList[index]) {
                    this.$set(this.alertMenuOpenList, index, false);
                }
            };
        },
        onNofiticationDuplicate(index) {
            const duplicatedAlert = { ...this.metricAlerts[index] };
            const originalId = duplicatedAlert.id;
            delete duplicatedAlert.id;
            duplicatedAlert.name = getDuplicatedName(duplicatedAlert, this.alerts);
            this.$store.dispatch('alerting/setAlert', duplicatedAlert).then(() => {
                this.$store.dispatch('alerting/getEmailAction', originalId).then(action => {
                    if (action) {
                        const actionAlert = this.alerts.filter(alert => alert.name === duplicatedAlert.name && alert.customMetricId === duplicatedAlert.customMetricId);
                        delete action.id;
                        this.$store.dispatch('alerting/setEmailAction', { alertId: actionAlert[0].id, action: action });
                    }
                });
            });
            this.$set(this.alertMenuOpenList, index, false);
        },
        onNofiticationDelete(index) {
            this.$store.dispatch('alerting/deleteAlert', this.metricAlerts[index]).catch(() => {
                this.$bus.emit(this.$bus.events.notification, {
                    notificationStatus: 'danger',
                    text: 'Oops! Something went wrong. Wait a few minutes and try again or contact us if the problem continues.',
                    timeLapse: 0
                });
            });
            this.$set(this.alertMenuOpenList, index, false);
        },
        colorIndex(index) {
            return Math.floor(index % 10);
        }
    }
};
</script>

<style lang="scss" scoped>
$sb-600: #2157d0;
$sb-500: #2e72f3;

.border {
    border: solid 1px #e7eaee;
}
.border-bottom {
    border-bottom: solid 1px #e7eaee;
}
.border-top {
    border-top: solid 1px #e7eaee;
}

.float-right {
    float: right;
}

.alert-name {
    width: 50%;
}
.new-alert {
    color: $sb-500;
    &:hover {
        color: $sb-600;
    }
}
.has-background-sb-500 {
    background-color: $sb-500;
    &:hover {
        background-color: $sb-600;
    }
}

.alert-area {
    height: 600px;
}

.color-circle-0 {
    fill: #0896fd !important;
}
.color-circle-1 {
    fill: #50d297 !important;
}
.color-circle-2 {
    fill: #ffb26e !important;
}
.color-circle-3 {
    fill: #ff5f6f !important;
}
.color-circle-4 {
    fill: #ff73c3 !important;
}
.color-circle-5 {
    fill: #9ce269 !important;
}
.color-circle-6 {
    fill: #be99ff !important;
}
.color-circle-7 {
    fill: #ffe26e !important;
}
.color-circle-8 {
    fill: #8a99ff !important;
}
.color-circle-9 {
    fill: #77d2ff !important;
}

.notification-menu {
    left: -270px;
}

.notifications-box {
    height: 1000px;
    max-width: 368px;
}
</style>
