<template>
    <div id="filter-summary">
        <div class="has-text-primary mt-4">
            <span>{{ title }}</span>
        </div>
        <div v-for="(filter, index) in advancedFilters" :key="filter.name + filter.excluded" class="mt-5 mb-2">
            <span>
                <span v-if="index > 0" class="mr-4 is-italic">AND</span>
                <span class="tag is-rounded has-text-primary has-background-primary-lighter mr-4 is-size-8" :class="index > 0 ? '' : 'ml-12'"> {{ getFilterName(filter.name) }}</span>
                <span v-if="filter.target" class="mr-4">{{ filter.target }}</span>
                <span v-if="filter.excluded" class="mr-4">{{ getExcluded(filter) }}</span>
                <span class="has-text-weight-bold">
                    <span v-for="(value, i) in filter.value" :key="value">
                        <span v-if="i > 0"> OR </span>
                        {{ getValue(value) }}
                    </span>
                </span>
            </span>
        </div>
    </div>
</template>

<script>
import AdvancedFilters from '../../models/filters/advanced_filters';
export default {
    name: 'FilterSummary',
    props: {
        filters: {
            type: Object,
            required: true
        }
    },
    computed: {
        advancedFilters() {
            if (!this.filters || !this.filters.advancedFilters) return [];
            return this.filters.advancedFilters;
        },
        title() {
            if (this.advancedFilters !== null && this.advancedFilters.length > 0) return 'Applied Filters';
            return 'You have not applied filters';
        }
    },
    methods: {
        addAnd(index, j) {
            return index !== j || j !== 0;
        },
        getExcluded(filter) {
            return AdvancedFilters.ExclusiveAdvancedFilter.excludedOptions[filter.excluded];
        },
        getFilterName(filter) {
            if (/[A-Z]/.test(filter)) {
                filter = filter.replace(/([a-z](?=[A-Z]))/g, '$1 ');
            }
            return filter.charAt(0).toUpperCase() + filter.slice(1);
        },
        getValue(value) {
            if (value.startsWith('CATEGORY')) {
                return AdvancedFilters.GmailTabFilter.valueOptions[value];
            }
            return value.toLowerCase();
        }
    }
};
</script>
