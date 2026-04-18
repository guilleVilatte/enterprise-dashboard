<template>
    <notification v-if="notificationData" :notification-data="notificationData">
        <template #bottom>
            <div class="progress-bar relative" :class="notificationData.barCssClass">
                <span class="absolute" :style="`width: ${progress}%;`"></span>
            </div>
            <div v-if="timeEstimation !== null" class="is-size-9 mt-2">
                <span>About {{ timeEstimation }} remaining</span>
            </div>
        </template>
    </notification>
</template>

<script>
import dayjs from 'dayjs';
import { mapGetters, mapState } from 'vuex';

import { BATCH_KINDS, BATCH_STATUS } from '../../models/batch';
import dateHelpers from '../../utils/date_helpers';
import { NotificationData } from './notification_data';
import Notification from './notification.vue';

export default {
    name: 'NotificationBatch',
    components: { Notification },
    props: {
        batchType: {
            type: String,
            default: null
        }
    },
    data() {
        return {
            progress: 0,
            timeEstimation: null,
            firstProgress: null,
            notificationData: null,
            isPollerLoading: false
        };
    },
    computed: {
        ...mapState('user', ['user']),
        ...mapGetters('batch', ['premiumBatch', 'restoreBatch']),
        ...mapGetters('team', { firstTeam: 'firstTeam' }),
        ...mapGetters('user', ['isTeam'])
    },
    watch: {
        premiumBatch: {
            immediate: true,
            handler(val) {
                if (val && !this.isPollerLoading) {
                    this.isPollerLoading = true;
                    this.checkBatch();
                }
            }
        },
        restoreBatch: {
            immediate: true,
            handler(val) {
                if (val && !this.isPollerLoading) {
                    this.isPollerLoading = true;
                    this.checkBatch();
                }
            }
        }
    },
    methods: {
        checkBatch() {
            this.$store.dispatch('batch/fetchBatches').then(() => {
                if (this.batchType === 'premium') {
                    let activeBatch = BATCH_KINDS.premium;
                    if (!this.user.permissions(this.$em.constants.USER_PERMISSIONS.canManageTeams)) activeBatch = BATCH_KINDS.premiumTeam;
                    this.showBatchLoader(activeBatch, `Welcome to Email Meter ${this.isTeam ? 'Teams' : 'Pro'}!`, "We're just getting started loading your past data — No worries, it's in our hands");
                } else if (this.batchType === 'restore') {
                    let formattedDate = '';
                    if (this.restoreBatch) formattedDate = dayjs(this.restoreBatch.startDate).format('MMM YY');
                    this.showBatchLoader(
                        BATCH_KINDS.restore,
                        "It's been a while since your last visit",
                        `We are recovering data from ${formattedDate} onwards. This might take some time – We’ll notify you via email!`
                    );
                }
            });
        },
        showBatchLoader(activeBatch, title, text) {
            const batchType = [BATCH_KINDS.premiumTeam, BATCH_KINDS.premium].includes(activeBatch) ? 'premiumBatch' : 'restoreBatch';
            if (this[batchType] && !this[batchType].isComplete()) {
                this.$store.dispatch('batch/pollBatchProgress', { kind: activeBatch, timelapse: 5000 }).then(() => {
                    this.$store.dispatch('user/fetchUser');
                });
                const type = activeBatch === BATCH_KINDS.restore ? BATCH_KINDS.restore : BATCH_KINDS.premium;
                this.notificationData = new NotificationData({
                    notificationStatus: type,
                    hasClose: false,
                    title,
                    text,
                    barCssClass: type,
                    timeLapse: 0
                });
                let loopId = null;
                const loop = () => {
                    let progress = this[batchType].progress;
                    if (this[batchType].status === BATCH_STATUS.done) {
                        progress = 100;
                        setTimeout(() => (this.notificationData = null), 1000);
                        clearInterval(loopId);
                    }
                    this.progress = progress;

                    if (this.firstProgress === null) this.firstProgress = { ts: new Date(), progress };
                    else {
                        const estimationSeconds = dateHelpers.estimateEndOfPercent(this.firstProgress.progress, this.firstProgress.ts, progress);
                        if (estimationSeconds !== Infinity) {
                            if (estimationSeconds < 60) this.timeEstimation = `${estimationSeconds} seconds`;
                            else this.timeEstimation = `${Math.ceil(estimationSeconds / 60)} minutes`;
                        }
                    }
                };
                loop();
                loopId = setInterval(loop, 1000);
            }
        }
    }
};
</script>

<style lang="scss" scoped>
@import '../../styles/variables';

.notification::v-deep {
    &.is-restore {
        background-color: #25334e;
        color: $white;
    }

    &.is-premium {
        background-color: #000205;
        color: $white;
    }

    & .progress-bar {
        margin-top: -0.75rem;

        &,
        & > span {
            height: 4px;
            border-radius: 2px;
            transition: width 0.2s;
        }

        &.restore {
            background-color: #000205;

            & > span {
                background-color: #0996fc;
            }
        }

        &.premium {
            background-color: #25334e;

            & > span {
                background-color: #ffe947;
            }
        }
    }
}
</style>
