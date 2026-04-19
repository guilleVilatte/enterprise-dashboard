<template>
    <div id="filter-wrapper">
        <alerting-filter-navbar :filters="filters" :is-expanded="showFilters" :show-summary="false" @toggle-filters="showFilters = !showFilters"></alerting-filter-navbar>
        <div v-show="showFilters" class="filters-container shadow">
            <div v-if="Boolean(filters)" class="px-4">
                <date-filter :filter="filters.dateFilter" @filter-update="onDateFilterUpdate"></date-filter>
                <user-filter v-if="usersList.length > 1" :read-only="true" :filter="filters.usersFilter" :users-list="usersList" @manage-users="$emit('manage-users')"></user-filter>
                <advanced-filters-filter
                    :read-only="true"
                    :filters="filters.advancedFilters"
                    :clean-filters="filters.advancedFilters"
                    :from-custom-metric="true"
                    @manage-advanced-filters="$emit('manage-advanced-filters')"
                ></advanced-filters-filter>
            </div>
            <div class="filter-buttons">
                <div class="buttons mb-0 button-wrapper">
                    <button class="button is-primary is-fullwidth" :disabled="!filtersChanged" @click="saveFilters">Apply Filters</button>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { mapGetters } from 'vuex';

import AdvancedFiltersFilter from '../filter_navbar/advanced_filters_filter.vue';
import DateFilter from '../filter_navbar/date_filter.vue';
import UserFilter from '../filter_navbar/user_filter.vue';
import AlertingFilterNavbar from './alerting_filter_navbar.vue';

export default {
    name: 'FilterBar',
    components: {
        AlertingFilterNavbar,
        DateFilter,
        UserFilter,
        AdvancedFiltersFilter
    },
    props: {
        filters: {
            type: Object,
            required: true
        },
        isFakeDateFilter: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            showFilters: false,
            filtersChanged: false,
            hasUpdatedDateFilter: false,
            newDateFilter: null
        };
    },
    computed: {
        ...mapGetters('team', { usersList: 'getAllTeamMembers' })
    },
    methods: {
        areSameFilter(f1, f2) {
            return JSON.stringify(f1) === JSON.stringify(f2);
        },
        onDateFilterUpdate(dateFilter) {
            if (dateFilter && !this.areSameFilter(this.newDateFilter)) {
                this.hasUpdatedDateFilter = true;
                this.filtersChanged = true;
                this.newDateFilter = dateFilter;
            }
        },
        saveFilters() {
            if ((this.isFakeDateFilter && this.hasUpdatedDateFilter) || !this.isFakeDateFilter) {
                this.$emit('date-range-update', this.newDateFilter);
            }
            this.showFilters = false;
        }
    }
};
</script>

<style lang="scss" scoped>
@import '../../styles/variables';

#filter-wrapper {
    flex: 1;

    .filters-container {
        background-color: #fff;
        border-bottom-left-radius: $radius-large;
        border-bottom-right-radius: $radius-large;
    }

    .section {
        border-bottom: 1px solid #efefef;
    }
}

.filter-buttons {
    margin-top: 2rem;
    padding-bottom: 2rem;
    display: flex;

    .button-wrapper {
        width: 150px;
        margin: auto;

        button:not(:last-child) {
            margin-right: 1.5rem;
        }
    }
}
</style>
