<template>
    <div class="filter-bar shadow has-background-white is-size-8 py-3 px-5" :class="{ 'level-expanded rounded-b-none': isExpanded }" @click="toggle()">
        <div class="level edit-filters flex level mb-0 is-mobile" :class="{ 'mb-3': showFilterSummary }">
            <div class="level-left">
                <i class="em-icon filter"></i>
                <span class="has-text-weight-bold is-hidden-mobile ml-3">FILTER EMAILS</span>
            </div>
            <div class="level-item">
                <span v-for="(tag, index) in tags" :key="index" class="tag is-rounded has-text-primary has-background-primary-lighter is-size-9">{{ tag }}</span>
            </div>
            <div class="level-right">
                <span class="is-hidden-mobile ml-12 mr-1">Edit Filters</span>
                <i v-if="!isExpanded" class="em-icon chevron-down"></i>
                <i v-else class="em-icon chevron-up"></i>
            </div>
        </div>
        <filter-summary v-if="showFilterSummary" :filters="filters" class="border-summary"></filter-summary>
    </div>
</template>

<script>
import dayjs from 'dayjs';
import { mapGetters } from 'vuex';

import { PERIOD_SPAN_KINDS } from '../../constants/em';
import FilterSummary from './filter_summary';

export default {
    name: 'FilterNavbar',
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
        tags() {
            if (!this.filters) return null;
            return [this.getDateTags(this.filters.dateFilter), this.getUsersTags(this.filters.usersFilter)].filter(Boolean);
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

            if (usersList.length < 2) {
                return null;
            }
            if (usersFilter) {
                if (usersFilter.value.length === usersList.length) {
                    return 'All users';
                } else if (usersFilter.value.length === 1) {
                    const userFilter = usersList.find(u => u.googleUserId === usersFilter.value[0]);
                    return userFilter.email;
                } else {
                    return `${usersFilter.value.length} users`;
                }
            } else {
                return user.email;
            }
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
</style>
