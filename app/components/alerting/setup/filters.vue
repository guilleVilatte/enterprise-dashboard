<template>
    <div class="mt-4 md:mt-24 mb-4 md:mb-8">
        <div class="text-left md:text-center pl-2">
            <h1 class="is-size-4 has-text-weight-bold is-capitalized mb-2 w-4/5 md:w-full">Create your Custom Metric</h1>
            <p class="is-size-6">Which Advanced Filters do you want to apply to your Custom Metric?</p>
        </div>
        <div class="mt-8 mx-auto max-w-2xl">
            <div class="mb-2 rounded-md border border-solid has-background-gray-100 border-gray-200 shadow">
                <div class="flex items-center px-6 py-5 rounded-md">
                    <p class="flex-1 is-size-5 has-text-weight-bold m-0">{{ metricName }} Filters</p>
                </div>
                <div>
                    <hr class="m-0 has-background-gray-300" />
                    <div class="flex flex-col p-6">
                        <p class="is-size-7 has-text-grey-darker">Select the Advanced Filters you’d like to apply to this Custom Metric. You can apply as many as you’d like.</p>
                        <div class="mt-4 px-1 overflow-x-auto">
                            <advanced-filters-group :check-permission="false" :filters="cleanFilters" @filter-update="onFilterUpdate"></advanced-filters-group>
                        </div>
                    </div>
                    <hr class="m-0 md:m-1 has-background-gray-300" />
                    <div class="p-6 flex-wrap md:flex">
                        <div class="flex-1">
                            <button class="button is-white has-text-black has-text-weight-bold ml-auto px-4 mr-2" @click="$emit('filters', [])">I don't want to use any Advanced Filters</button>
                        </div>
                        <span class="flex mt-4 md:mt-0">
                            <button class="button is-white has-text-black has-text-weight-bold ml-auto px-4 mr-2" @click="$emit('back')">Back</button>
                            <button class="button is-primary has-background-sb-500 has-text-weight-bold ml-auto" :disabled="!canContinue" @click="onSubmit">Apply Filters</button>
                        </span>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import AdvancedFiltersGroup from '../../filter_navbar/advanced_filters_group.vue';

export default {
    name: 'Filters',
    components: { AdvancedFiltersGroup },
    props: {
        metricName: {
            type: String,
            required: true
        },
        isNew: {
            type: Boolean,
            default: true
        },
        filterParams: {
            type: Array,
            default: null
        }
    },
    data() {
        return {
            cleanFilters: [],
            rawFilters: []
        };
    },
    computed: {
        canContinue() {
            return this.rawFilters.some((f) => f?.isValid() ?? false);
        }
    },
    mounted() {
        window.onpopstate = (event) => {
            if (event.state) this.$emit('back');
        };
        this.$emit('set-previous', 'teamMembers');
    },
    beforeMount() {
        if (this.filterParams) {
            this.cleanFilters = this.filterParams;
            this.rawFilters = this.filterParams;
        }
    },
    methods: {
        onFilterUpdate(filters) {
            this.rawFilters = filters;
            this.cleanFilters = this.rawFilters.filter((f) => f && f.value && f.value.length >= 1 && f.isValid());
        },
        onSubmit() {
            this.$emit('filters', this.cleanFilters);
        }
    }
};
</script>
