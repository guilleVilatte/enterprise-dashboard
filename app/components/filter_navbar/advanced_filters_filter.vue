<template>
    <base-filter id="advanced-filters" icon="em-icon filter" header="ADVANCED FILTERS">
        <template v-if="readOnly" #description>
            <p>Advanced Filters applied to this Custom Metric</p>
        </template>
        <template v-else #description>
            <p>Include emails that match the following rules.</p>
            <p class="is-size-9 has-text-grey">
                Note: press
                <code>enter</code> to separate values.
            </p>
        </template>
        <template #filter>
            <advanced-filters-group
                :read-only="readOnly"
                :filters="filters"
                :clean-filters="cleanFilters"
                :from-custom-metric="fromCustomMetric"
                @filter-update="$emit('filterUpdate', $event)"
                @show-error-message="showError"
            ></advanced-filters-group>
            <div v-if="readOnly" class="mt-6">
                <a href="#" @click="$emit('manage-advanced-filters')">Manage Advanced Filters</a>
                <p v-if="showErrorMessage" class="text-red-500 mt-1">Click on "Manage Advanced Filters" to modify the filters applied.</p>
            </div>
        </template>
    </base-filter>
</template>
<script>
import AdvancedFiltersGroup from './advanced_filters_group.vue';
import BaseFilter from './base_filter.vue';

export default {
    name: 'AdvancedFiltersFilter',
    components: {
        BaseFilter,
        AdvancedFiltersGroup
    },
    props: {
        filters: {
            type: Array,
            default: () => [null]
        },
        readOnly: {
            type: Boolean,
            default: false
        },
        cleanFilters: {
            type: Array,
            default: null
        },
        fromCustomMetric: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            showErrorMessage: false
        };
    },
    methods: {
        showError() {
            this.showErrorMessage = true;
            setTimeout(() => {
                this.showErrorMessage = false;
            }, 5000);
        }
    }
};
</script>

<style lang="scss" scoped>
@import '../../styles/variables';
@import '../../styles/mixins';

.filter {
    margin: -0.25rem -0.25rem 0.25rem -0.25rem;

    .column {
        padding: 0.25rem;
    }
}

.filter button.add-filter {
    border-color: transparent;
    & > i {
        font-size: 1.5rem;
        line-height: 0;
    }
}

.notification {
    .button {
        height: 1.5em;
    }
}
</style>
