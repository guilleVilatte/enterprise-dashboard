<template>
    <div>
        <benchmark-card
            :key="benchmarkData.label"
            :metric="benchmarkData"
            :value="benchmarkData.value[0]"
            :category="current"
            :report="true"
            :error="showError"
            :loading="loading"
            :category-text="categoryText"
            @change-current="setCategory"
        ></benchmark-card>
    </div>
</template>

<script>
import { mapGetters, mapState } from 'vuex';

import { BENCHMARKS_CAT } from '../../../constants/benchmarks';
import modalsEnum from '../../../utils/modals_enum';
import BenchmarkCard from '../../benchmark/card.vue';
export default {
    name: 'ReportBenchmark',
    components: { BenchmarkCard },
    props: {
        value: {
            type: Number,
            default: null
        },
        loading: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            current: BENCHMARKS_CAT.global,
            CATEGORY_BASE_TEXT: 'the average person'
        };
    },
    computed: {
        ...mapState('filter', ['metrics']),
        ...mapGetters('filter', ['summaryDiff']),
        ...mapState('benchmark', ['benchmarks']),
        ...mapState('user', ['user']),
        ...mapGetters('user', ['onboardingProfile']),
        benchmark() {
            return this.benchmarks?.find((b) => b.category === this.current) ?? null;
        },
        benchmarkData() {
            return {
                label: 'Compare Yourself',
                metric: 'messages_received',
                action: 'receive',
                value: [this.value],
                color: ['#3DBEFF'],
                data: this.benchmark?.received,
                tooltip: 'See how your stats compare to the average Email Meter user for sent emails, received emails and response time. Select a category for more in-depth comparisons!'
            };
        },
        categoryText() {
            const texts = {
                'global': `${this.CATEGORY_BASE_TEXT}`,
                'role': `${this.CATEGORY_BASE_TEXT} with your role`,
                'industry': `${this.CATEGORY_BASE_TEXT} in your industry`,
                'companySize': `${this.CATEGORY_BASE_TEXT} in a company your size`
            };
            return texts[this.current];
        },
        showError() {
            return !this.user.config.allowExternalBenchmarking && !this.loading;
        }
    },
    methods: {
        setCategory(val) {
            if (val === BENCHMARKS_CAT.global) this.current = BENCHMARKS_CAT.global;
            else if (this.onboardingProfile[val]) this.current = val;
            else {
                this.$bus.emit(this.$bus.events.showModal, modalsEnum.benchmark, { isLarge: false, isMedium: true, category: true });
            }
        }
    }
};
</script>

<style></style>
