<template>
    <section id="custom-metrics-menu" class="section inter mt-6">
        <div class="lab-menu">
            <h2 class="is-size-5 has-text-weight-bold is-capitalized mb-2 float-left">Custom metrics</h2>
            <hr class="mb-0 mt-1 md:my-6" />
            <div class="flex-wrap w-full flex mt-2 md:mt-0">
                <div
                    v-for="(customMetric, index) in sortedCustomMetrics"
                    :key="customMetric.id"
                    class="my-1 md:my-3 md:mx-3 shadow rounded has-background-gray-100"
                    :class="[{ 'metric-option-hover hover:shadow-lg cursor-pointer': !isSomeDropdownOpen }, !isMobileOrTablet ? 'metric-option' : 'w-full']"
                >
                    <div class="rounded h-full flex flex-col" @click="openCustomMetric(customMetric)">
                        <div class="border-bottom p-6 pb-4 flex">
                            <div class="flex-1">
                                <p class="has-text-weight-bold is-size-7 mb-0">{{ capitalize(customMetric.name) }}</p>
                                <p class="is-size-8 has-text-grey">{{ customMetric.formattedBaseMetric }}</p>
                            </div>
                            <div>
                                <span
                                    class="flex items-center justify-center border more-button p-2 has-text-centered rounded cursor-pointer drop-d-menu"
                                    @click.stop="$set(isDropdownOpenList, index, !isDropdownOpenList[index])"
                                >
                                    <span class="flex items-center justify-center border w-10 h-10 p-2 has-text-centered rounded drop-d-menu">
                                        <img class="m-8 three-dots" width="20px" src="../../../resources/static/images/icons/three_dots.svg" />
                                    </span>
                                </span>
                                <drop-down v-if="isDropdownOpenList[index]" :custom-metric="customMetric" @close-dropdown="$set(isDropdownOpenList, index, false)"></drop-down>
                            </div>
                        </div>
                        <div class="flex-1 p-6 pt-4 pb-4 border-bottom text-gray-800 is-size-8">
                            <p v-if="metricUserCount[customMetric.id]"><i class="em-icon menu-user mr-2"></i>N.º of Users: {{ metricUserCount[customMetric.id] }}</p>
                            <p><i class="em-icon filter mr-2"></i>Advanced Filters: {{ getAdvancedFiltersLength(customMetric) }}</p>
                            <p><i class="em-icon response-time mr-2"></i>Notifications: {{ alertCount[customMetric.id] }}</p>
                        </div>
                        <div>
                            <p class="p-6 pt-4 pb-4 has-text-grey is-size-8">Last edited {{ getLastEdit(customMetric.modified) }}</p>
                        </div>
                    </div>
                </div>
                <div class="my-1 md:my-3 md:mx-3 cursor-pointershadow has-background-white has-text-centered pt-20 add-metric w-full rounded" :class="{ 'metric-option': !isMobileOrTablet }">
                    <button class="button mt-4 mb-2 is-primary is-outlined create-new has-text-weight-bold inter" @click="newCustomMetric">Add Custom Metric</button>
                </div>
            </div>
        </div>
    </section>
</template>

<script>
import { mapGetters, mapState } from 'vuex';

import PAGE_NAMES from '../../router/pages';
import DropDown from './drop_down.vue';

export default {
    name: 'CustomMetricMenu',
    components: {
        DropDown
    },
    data() {
        return {
            isDropdownOpenList: [],
            alertCount: {},
            metricUserCount: {}
        };
    },
    computed: {
        ...mapState('alerting', ['customMetrics']),
        ...mapState('alerting', ['alerts']),
        ...mapGetters(['isMobileOrTablet']),
        ...mapGetters('user', ['isTeam']),
        sortedCustomMetrics() {
            return this.customMetrics.slice(0).sort((a, b) => a.modified - b.modified);
        },
        isSomeDropdownOpen() {
            return this.isDropdownOpenList.some((e) => e);
        }
    },
    watch: {
        customMetrics: {
            handler() {
                this.customMetrics.forEach((customMetric) => {
                    this.$set(this.alertCount, customMetric.id, customMetric.getAlerts(this.alerts).length);
                    // eslint-disable-next-line dot-notation
                    const metricUserCount = customMetric.queryParams['user_ids']?.split(',').length;
                    if (metricUserCount && metricUserCount > 0) {
                        this.$set(this.metricUserCount, customMetric.id, metricUserCount);
                    }

                    if (!customMetric.metricData) {
                        this.$store.dispatch('alerting/fetchMetricData', { customMetric: customMetric, teamView: this.isTeam });
                    }
                });
            },
            immediate: true
        }
    },
    methods: {
        openCustomMetric(customMetric) {
            if (this.isSomeDropdownOpen) {
                this.isDropdownOpenList = new Array(this.isDropdownOpenList.length).fill(false);
            } else {
                this.$router.push({ name: PAGE_NAMES.customMetric, params: { customMetric: customMetric.slug } });
            }
        },
        newCustomMetric() {
            this.$emit('create-new-metric');
        },
        getAdvancedFiltersLength(customMetric) {
            let count = 0;
            Object.keys(customMetric.queryParams).forEach((key) => {
                if (!key.includes('timestamp') && !key.includes('user_ids')) count += 1;
            });
            return count;
        },
        capitalize(customMetricName) {
            const customName = customMetricName[0].toUpperCase() + customMetricName.slice(1);
            if (customName.length > 30) return `${customName.slice(0, 30)}...`;
            else return customName;
        },
        getLastEdit(date) {
            const d = new Date(date);
            return `${d.getDate()}/${d.getMonth() < 10 ? '0' : ''}${d.getMonth()}/${d.getFullYear()}`;
        }
    }
};
</script>

<style lang="scss" scoped>
@import '../../styles/variables';
$sb-600: #2157d0;
$sb-200: #abd0fd;

.metric-option {
    width: 30% !important;
    &.metric-option-hover:hover {
        background-color: white !important;
        box-shadow:
            0px 1px 2px rgba(0, 0, 0, 0.02),
            0px 1px 2px rgba(0, 0, 0, 0.06) !important;
    }
}
.inter {
    font-family: 'Inter', sans-serif !important;
}
.border {
    border: 1px solid #e7eaee;
}
.border-bottom {
    border-bottom: solid 1px #e7eaee;
}
.more-button {
    width: 40px;
    height: 40px;
}
.drop-d-menu:hover {
    background-color: $primary-100 !important;
    fill: $primary !important;
}
.add-metric {
    height: 238px;
}
.create-new {
    border-color: $sb-200 !important;
    &:hover {
        background-color: white !important;
        color: $sb-600 !important;
    }
}
</style>
