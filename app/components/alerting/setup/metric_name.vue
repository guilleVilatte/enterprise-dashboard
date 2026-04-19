<template>
    <div class="mt-4 md:mt-24 mb-4 md:mb-8">
        <div class="text-left md:text-center pl-2">
            <h1 class="is-size-4 has-text-weight-bold is-capitalized is-2 mb-2 w-4/5 md:w-full">Create your Custom Metric</h1>
            <p class="is-size-6">What do you want to call your Custom metric?</p>
        </div>
        <div class="mt-4 md:mt-8 mx-auto max-w-xl">
            <div class="mb-2 rounded-md border border-solid border-red-500 shadow">
                <div class="flex items-center px-6 py-5 has-background-gray-100 rounded-md">
                    <p class="flex-1 is-size-5 has-text-weight-bold m-0">Name Your Custom Metric</p>
                </div>
                <div class="has-background-gray-100">
                    <hr class="m-0 has-background-gray-300" />
                    <div class="flex flex-col p-6">
                        <p class="m-0 has-text-grey-darker text-sm md:text-base">Give a different name to each of your custom metrics so you can easily find them when you need them.</p>
                        <input
                            v-model="inputText"
                            type="text"
                            placeholder="e.g. Important KPI"
                            class="mt-4 input has-background-white border border-solid border-sb-200 has-text-gray-900 has-text-weight-bold"
                            :class="{ 'text-red-500 error': showRepeatedNameE || showLengthNameE }"
                            @input="checkChars()"
                        />
                        <div class="mt-2">
                            <p v-if="showRepeatedNameE" class="text-red-500 is-size-9">You’ve already used this name for another Custom Metric</p>
                            <p v-if="showLengthNameE" class="text-red-500 is-size-9">This name is too long! Please choose a shorter name</p>
                            <p v-if="!isEdit" class="is-size-9 has-text-gray-800 font-medium">Don’t worry, you can always change this later</p>
                        </div>
                        <span class="flex mt-4 md:mt-10">
                            <button class="button is-white has-text-black has-text-weight-bold ml-auto px-4" @click="$emit('back')">Back</button>
                            <button :disabled="checkInput(inputText) || showLengthNameE" class="button is-primary has-background-sb-500 has-text-weight-bold ml-2" @click="onButtonClick">
                                Confirm
                            </button>
                        </span>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { mapState } from 'vuex';
export default {
    name: 'MetricName',
    props: {
        isTeam: {
            type: Boolean,
            required: true
        },
        metric: {
            type: Object,
            required: true
        }
    },
    data() {
        return {
            inputText: null,
            showRepeatedNameE: false,
            showLengthNameE: false,
            isEdit: false
        };
    },
    computed: {
        ...mapState('alerting', ['customMetrics'])
    },
    mounted() {
        if (this.metric.name) {
            this.isEdit = true;
        }
        this.inputText = this.metric.name ?? '';

        window.onpopstate = (event) => {
            if (event.state) this.$emit('back');
        };
        this.$emit('set-previous', 'metricSelector');
    },
    methods: {
        onButtonClick() {
            if (this.inputText.length > 0) {
                this.$emit('name', this.inputText);
            }
        },
        checkInput(name) {
            return !(name?.length && !this.isRepeated(name));
        },
        isRepeated(name) {
            if (this.customMetrics.some((e) => e.name === name && this.metric.id !== e.id)) {
                this.showRepeatedNameE = true;
                return true;
            }
            this.showRepeatedNameE = false;
            return false;
        },
        checkChars() {
            if (this.inputText.length > 40) this.showLengthNameE = true;
            else this.showLengthNameE = false;
        }
    }
};
</script>

<style lang="scss" scoped>
$gray-800: #3b3d40;

.error {
    background-color: #fef5f6 !important;
    border-color: #f5a3ab !important;
}

.has-text-gray-800 {
    color: $gray-800;
}
</style>
