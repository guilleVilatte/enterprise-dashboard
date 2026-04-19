<template>
    <div id="filter-wrapper">
        <filter-navbar v-if="currentPageFilters" :filters="currentPageFilters" :is-expanded="showFilters" :show-summary="canUseAdvancedFilters" @toggle-filters="toggleFilters"></filter-navbar>
        <div v-show="showFilters" class="filters-container shadow">
            <div v-if="Boolean(currentPageFilters)" class="px-4">
                <monthly-filter v-if="$route.path === $em.constants.PAGE_PATHS.monthly" @filter-update="updateDateFilter"> </monthly-filter>
                <weekly-filter v-if="$route.path === $em.constants.PAGE_PATHS.weekly" @filter-update="updateDateFilter"> </weekly-filter>
                <date-filter
                    v-if="canUseAdvancedFilters && ($route.path === $em.constants.PAGE_PATHS.custom || $route.path === $em.constants.PAGE_PATHS.team)"
                    :default-team-view="showDefaultTeamView"
                    @filter-update="updateDateFilter"
                ></date-filter>
                <user-filter v-if="canUseAdvancedFilters && usersList.length > 1" :filter="usersFilter" :users-list="usersList" @filter-update="updateUsersFilter"></user-filter>
                <advanced-filters-filter
                    v-if="
                        ($route.path !== $em.constants.PAGE_PATHS.team && $waffle.switch_is_active('advanced_filters')) ||
                        ($route.path === $em.constants.PAGE_PATHS.team && $waffle.switch_is_active('team_advanced_filters'))
                    "
                    :filters="advancedFilters"
                    :clean-filters="cleanFilters"
                    @filter-update="updateAdvancedFilters"
                ></advanced-filters-filter>
            </div>
            <div class="filter-buttons">
                <div class="buttons mb-0 button-wrapper">
                    <button class="button is-primary is-fullwidth" :disabled="!enableApplyBtn" @click="saveFilters()">Apply Filters</button>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { mapGetters, mapState } from 'vuex';

import FilterUtils from '../../models/filters/filter_utils';
import AdvancedFiltersFilter from './advanced_filters_filter.vue';
import DateFilter from './date_filter.vue';
import FilterNavbar from './filter_navbar.vue';
import MonthlyFilter from './monthly_filter.vue';
import UserFilter from './user_filter.vue';
import WeeklyFilter from './weekly_filter.vue';

export default {
    name: 'FilterWrapper',
    components: {
        FilterNavbar,
        DateFilter,
        MonthlyFilter,
        WeeklyFilter,
        UserFilter,
        AdvancedFiltersFilter
    },
    props: {
        routeEnter: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            dateFilter: null,
            usersFilter: null,
            advancedFilters: [],
            showFilters: false,
            filterValidation: {
                dateFilter: true,
                usersFilter: true,
                advancedFilters: true
            },
            filtersInitialized: false,
            advancedFilterValid: true,
            cleanFilters: null,
            userInit: false
        };
    },
    computed: {
        ...mapState('user', ['user']),
        ...mapGetters('team', { usersList: 'getAllTeamMembers' }),
        ...mapGetters('filter', ['currentPageFilters']),
        enableApplyBtn() {
            return this.filtersInitialized && Object.values(this.filterValidation).every(Boolean) && this.advancedFilterValid;
        },
        canUseAdvancedFilters() {
            return this.user.permissions(this.$em.constants.USER_PERMISSIONS.canAdvancedFilters);
        },
        showDefaultTeamView() {
            const hasFilters = this.$store.state.filter.filters[this.$route.path]?.dateFilter;
            const comesFromTeam = this.$route.path === this.$em.constants.PAGE_PATHS.team;
            return comesFromTeam && !hasFilters;
        },
        readyForDefault() {
            const allUsersSet = this.usersList.length === this.usersFilter?.value.length;
            return this.routeEnter && this.filterValidation.dateFilter && allUsersSet;
        }
    },
    watch: {
        '$route'() {
            this.showFilters = false;
            this.filtersInitialized = false;
            this.refreshFilters();
            this.$emit('show-content', !this.showFilters);
        },
        readyForDefault(newVal) {
            if (newVal && this.showDefaultTeamView) {
                this.saveFilters(false);
            }
        }
    },
    beforeMount() {
        this.refreshFilters();
    },
    methods: {
        refreshFilters() {
            let parsedFilters = this.$store.state.filter.filters[this.$route.path];
            if (!parsedFilters) {
                parsedFilters = FilterUtils.parseUrl(this.$route.query);
            }

            if (parsedFilters.dateFilter === null) {
                this.filterValidation.dateFilter = false;
                return;
            } else {
                this.filterValidation.dateFilter = true;
            }
            this.dateFilter = parsedFilters.dateFilter;
            this.usersFilter = parsedFilters.usersFilter;
            this.advancedFilters = FilterUtils.cleanSettings(parsedFilters.advancedFilters) || [];
        },
        updateDateFilter(dateFilter) {
            if (dateFilter) this.dateFilter = dateFilter;
            this.filtersInitialized = true;
            this.filterValidation.dateFilter = Boolean(dateFilter);
        },
        updateUsersFilter(usersFilter) {
            this.usersFilter = usersFilter;
            if (this.userInit) this.filtersInitialized = true;
            this.userInit = true;
            this.filterValidation.usersFilter = Boolean(usersFilter && usersFilter.value.length > 0);
        },
        updateAdvancedFilters(advancedFilters) {
            this.advancedFilters = advancedFilters;
            this.filtersInitialized = true;
            this.filterValidation.advancedFilters = advancedFilters.every((f) => f && f.value && f.value.length >= 1 && f.isValid());
        },
        saveFilters(toggle = true) {
            this.cleanFilters = FilterUtils.flattenAdvancedFilters(this.advancedFilters.filter(Boolean));
            const qs = FilterUtils.flattenFilters({
                dateFilter: this.dateFilter,
                usersFilter: this.usersFilter,
                advancedFilters: this.cleanFilters
            });

            this.$router.push({
                path: `${this.$route.path}?${qs}`
            });

            if (toggle) this.toggleFilters(false);
        },
        toggleFilters(newVal) {
            this.showFilters = newVal;
            this.$emit('show-content', !this.showFilters);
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
