<template>
    <button class="button is-primary is-outlined" :class="{ 'is-loading': exporting }" @click="exportCsv">CSV Export</button>
</template>

<script>
import { mapState } from 'vuex';

import { asyncCvsExport } from '../../api/csv_export';
import FilterUtils from '../../models/filters/filter_utils';
import Log from '../../utils/log';
import modalsEnum from '../../utils/modals_enum';
import { stringifyQuery } from '../../utils/query_params';
export default {
    props: {
        exportType: {
            type: String,
            required: true
        },
        eventName: {
            type: String,
            default: ''
        }
    },
    data() {
        return {
            exporting: false,
            metricFilter: ''
        };
    },
    computed: {
        ...mapState('user', ['user']),
        currentFilters() {
            return FilterUtils.flattenFiltersBqi(this.$store.getters['filter/currentPageFilters']);
        }
    },
    beforeMount() {
        this.$bus.on(this.$bus.events.setCsvConfig, this.setConfig);
    },
    beforeUnmount() {
        this.$bus.off(this.$bus.events.setCsvConfig, this.setConfig);
    },
    methods: {
        exportCsv() {
            window.dataLayer.push({ event: this.eventName });
            if (this.user.permissions(this.$em.constants.USER_PERMISSIONS.canExportToCsv)) {
                this.exporting = true;
                const filters = `${this.currentFilters}${this.metricFilter}`;
                asyncCvsExport(this.exportType, filters)
                    .then((res) => {
                        if (!res.cached) {
                            if (this.user.isTrial) this.$bus.emit(this.$bus.events.showModal, modalsEnum.freeTrial, { isLarge: false, isSmall: true, csv: true });
                            else {
                                this.$bus.emit(this.$bus.events.notification, {
                                    notificationStatus: 'success',
                                    text: 'Great! We are preparing a CSV file with your data which will be emailed to you shortly!',
                                    timeLapse: 0
                                });
                            }
                        } else {
                            this.$bus.emit(this.$bus.events.notification, {
                                notificationStatus: 'warning',
                                text: "Hey! It seems you're trying to export the same CSV again. Check your email or contact us if the problem continues.",
                                timeLapse: 0
                            });
                        }
                    })
                    .catch((err) => {
                        Log.error(err);
                        this.$bus.emit(this.$bus.events.notification, {
                            notificationStatus: 'danger',
                            text: 'Oops! Something went wrong. Wait a few minutes and try again or contact us if the problem continues.',
                            timeLapse: 0
                        });
                    })
                    .then(() => {
                        window.scrollTo(0, 0);
                        this.exporting = false;
                    });
            } else {
                this.$bus.emit(this.$bus.events.showModal, modalsEnum.paywall, { type: 'exportCsv', isLarge: true });
            }
        },
        setConfig(value) {
            if (value.exportType === this.exportType) {
                this.metricFilter = `&${stringifyQuery(value.filters)}`;
            }
        }
    }
};
</script>
