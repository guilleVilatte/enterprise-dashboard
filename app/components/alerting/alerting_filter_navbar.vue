<template>
    <div class="filter-bar shadow has-background-white is-size-8" :class="{ 'level-expanded rounded-b-none': isExpanded }" @click="toggle()">
        <div class="level edit-filters flex level mb-0 is-mobile" :class="[{ 'mb-3': showFilterSummary }, { 'flex-wrap': isMobileOrTablet }]">
            <div v-if="!isMobileOrTablet" class="flex-1 level-left py-5 px-6">
                <span class="is-size-7 has-text-weight-bold is-hidden-mobile">Filters</span>
            </div>
            <i v-else class="em-icon filter mx-3"></i>
            <div class="flex-1 flex justify-center level-center" :class="{ 'px-1 py-3': isMobileOrTablet }">
                <span v-for="(tag, index) in centerTags" :key="index" class="tag tag-blue mx-2 rounded-md has-text-weight-bold is-rounded has-text-primary has-background-primary-lighter is-size-9">{{
                    tag
                }}</span>
            </div>
            <i v-if="isMobileOrTablet" class="em-icon chevron-down mx-3" :class="{ 'chevron-right': isExpanded }"></i>
            <div v-if="!isMobileOrTablet || (isMobileOrTablet && rightTags.length)" class="flex-1 flex justify-end level-right px-6" :class="{ 'border-top px-1 py-3': isMobileOrTablet }">
                <span v-for="(tag, index) in rightTags" :key="index" class="tag tag-green mx-2 rounded-md has-text-weight-bold is-rounded has-text-primary has-background-primary-lighter is-size-9">{{
                    tag
                }}</span>
            </div>
        </div>
        <filter-summary v-if="showFilterSummary" :filters="filters" class="border-summary"></filter-summary>
    </div>
</template>

<script>
import dayjs from 'dayjs';
import { mapGetters } from 'vuex';

import { STATUS } from '../../api/parsers/bqi_parser';
import { PERIOD_SPAN_KINDS } from '../../constants/em';
import PAGE_NAMES from '../../router/pages';
import FilterSummary from '../filter_navbar/filter_summary.vue';

export default {
    name: 'AlertingFilterNavbar',
    components: { FilterSummary },
    props: {
        filters: {
            type: Object,
            required: true
        },
        isExpanded: {
            type: Boolean,
            required: true
        },
        showSummary: {
            type: Boolean,
            required: true
        }
    },
    computed: {
        ...mapGetters(['isMobileOrTablet']),
        centerTags() {
            return [this.getDateTags(this.filters.dateFilter)];
        },
        rightTags() {
            if (!this.filters) return null;
            return [this.getUsersTags(this.filters.usersFilter), this.getAdvancedFiltersTag(this.filters.advancedFilters)].filter(Boolean);
        },
        showFilterSummary() {
            return !this.isExpanded && this.showSummary && !this.isMobileOrTablet;
        }
    },
    methods: {
        getDateTags(dateFilter) {
            if (dateFilter) {
                const periodKind = this.$route.params.section;
                if (periodKind === PERIOD_SPAN_KINDS.monthly) {
                    return dayjs
                        .unix(dateFilter.timestampFrom)
                        .utc()
                        .format('MMMM YYYY');
                } else {
                    const periodFrom = dayjs
                        .unix(dateFilter.timestampFrom)
                        .utc()
                        .format('MMM D, YYYY');
                    const periodTo = dayjs
                        .unix(dateFilter.timestampTo)
                        .utc()
                        .format('MMM D, YYYY');
                    return `${periodFrom} - ${periodTo}`;
                }
            } else {
                return 'No date range';
            }
        },
        getUsersTags(usersFilter) {
            const usersList = this.$store.getters['team/getAllTeamMembers'];
            const user = this.$store.state.user.user;
            const firstLoad = Object.values(this.$store.state.filter.metrics ?? {}).every(m => m.status === STATUS.LOADING);

            if (usersList.length < 2) {
                return null;
            }

            if (usersFilter) {
                if (usersFilter.value.length === 1) {
                    const userFilter = usersList.find(u => u.googleUserId === usersFilter.value[0]);
                    return userFilter.email;
                } else {
                    return `${usersFilter.value.length} users`;
                }
            } else if (this.$route.name === PAGE_NAMES.team && firstLoad) {
                return 'All users';
            } else {
                return user.email;
            }
        },
        getAdvancedFiltersTag(advancedFilters) {
            if (advancedFilters && advancedFilters.length > 0) {
                return `${advancedFilters.length} advanced filter${advancedFilters.length > 1 ? 's' : ''}`;
            } else return null;
        },
        toggle() {
            this.$emit('toggle-filters', !this.isExpanded);
        }
    }
};
</script>

<style lang="scss" scoped>
@import '../../styles/mixins';
@import '../../styles/variables';

.tag {
    text-transform: uppercase;

    &.tag-blue {
        background-color: #ecf5fe !important;
        color: #2e72f3 !important;
    }

    &.tag-green {
        background: #d7f5e8 !important;
        color: #00a34c !important;
    }
}

.filter-bar {
    user-select: none;
    border-radius: $radius-large;

    .edit-filters {
        cursor: pointer;
    }
}

.border-summary {
    border-top: solid 1px #efefef;
    cursor: auto;
}
.level-expanded {
    border-bottom: solid 1px #efefef;
}
.level-item {
    @include mobile {
        flex-direction: column;
        align-items: center;
    }
}

.border-top {
    border-top: solid 1px #e7eaee;
}
</style>
