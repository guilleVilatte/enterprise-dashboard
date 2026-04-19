<template>
    <div>
        <trials-top-bar v-if="user.isTrial"></trials-top-bar>
        <section id="benchmark" class="section">
            <div class="border-bottom mb-10 flex">
                <h1 class="font-semibold flex-1 py-2" :class="isMobile ? 'text-ms' : 'text-3xl '">Email Performance Benchmarks</h1>
                <div v-if="!isMobile" v-click-outside="closePicker" class="relative">
                    <div class="has-background-white rounded px-4 py-1 cursor-pointer date-value flex" @click="pickerIsOpen = !pickerIsOpen">
                        <p class="flex-1 my-auto">{{ dateFormat }}</p>
                        <i class="em-icon date my-auto"></i>
                    </div>
                    <datepicker
                        v-if="pickerIsOpen"
                        ref="calendar"
                        v-model="date"
                        minimum-view="month"
                        maximum-view="month"
                        :inline="true"
                        :use-utc="true"
                        wrapper-class="calendar"
                        calendar-class="monthly-calendar"
                        class="month-picker absolute z-20 has-background-white rounded mt-2 shadow-md px-2 py-3"
                        :disabled-dates="{ customPredictor: disableDate }"
                        @input="dateSelected"
                    ></datepicker>
                </div>
            </div>
            <div v-if="!isMobile" class="columns gap-4">
                <div class="column is-one-third pl-3 pr-0 realtive">
                    <div class="sticky top-24">
                        <p class="text-xs text-gray-600 font-bold">WHO ARE WE COMPARING?</p>
                        <div class="pt-2">
                            <div v-if="!isTeam" class="rounded bg-gray-400 border-none px-4 py-2">
                                {{ user.email }}
                            </div>
                            <team-dropdown v-else @team-change="teamChange"></team-dropdown>
                        </div>
                        <div class="mt-6 mb-2 bg-gray-400 rounded py-5 px-4">
                            <p class="has-text-weight-medium">How your email compares to the {{ !(benchmark == BENCHMARKS_CAT.global) ? 'average for' : '' }}</p>
                            <h1 class="text-3xl font-bold my-2 is-capitalized leading-tight">{{ benchmarkName }}</h1>
                            <span class="text-xs has-text-weight-medium max-w-xs">
                                <p class="my-0">This data is based on your onboarding answers.</p>
                                <p><router-link tag="a" to="/settings/benchmarking" class="text-gray-900 underline">Change your answers here</router-link>.</p>
                            </span>
                        </div>
                        <p class="text-xs text-gray-700 max-w-xs ml-1">
                            These benchmarks were calculated using email data from thousands of inboxes.<br /><a
                                href="https://help.emailmeter.com/en/article/email-performance-benchmarks-19kv3em/"
                                target="_blank"
                                class="text-gray-700 underline"
                                >Read more</a
                            >
                        </p>
                    </div>
                </div>
                <div class="column">
                    <p class="text-xs text-gray-600 font-bold">WHO DO YOU WANT TO BE COMPARED TO?</p>
                    <benchmark-menu class="mb-2 sticky top-16 z-10" :selected="menuSelection" @option-change="setBenchmark"></benchmark-menu>
                    <benchmark-wrapper :current="benchmark" :selected-team="teamMembers" :loading="loading" :error="noDataError"></benchmark-wrapper>
                </div>
            </div>
            <div v-if="isMobile">
                <div class="has-background-white p-4 rounded">
                    <p>Oops!</p>
                    <h1 class="font-bold text-lg">This feature is only supported on desktop</h1>
                    <p>Sorry, this page might not display correctly in mobile devices.</p>
                    <router-link tag="button" class="button is-primary mt-2" to="/monthly">Go to Report</router-link>
                </div>
                <div class="text-center mt-10 mb-2"><img width="320px" src="../../../resources/static/images/cat.png" /></div>
            </div>
        </section>
    </div>
</template>

<script>
import dayjs from 'dayjs';
import ClickOutside from 'vue-click-outside';
import Datepicker from 'vuejs3-datepicker';
import { mapGetters, mapState } from 'vuex';

import TrialsTopBar from '../../components/base/trial_topbar.vue';
import { BENCHMARKS, BENCHMARKS_CAT, CATEGORY_VALUES } from '../../constants/benchmarks';
import { GENERIC_NOTIFICATION_ERROR_MESSAGE } from '../../constants/texts';
import UsersFilter from '../../models/filters/users_filter';
import METRIC_TYPE from '../../models/metric_type';
import benchmarkUtils from '../../utils/benchmark_utils';
import dateHelpers from '../../utils/date_helpers';
import modalsEnum from '../../utils/modals_enum';
import TeamDropdown from './drop_down.vue';
import BenchmarkMenu from './menu.vue';
import BenchmarkWrapper from './wrapper.vue';

export default {
    name: 'Benchmarks',
    components: { BenchmarkMenu, BenchmarkWrapper, TeamDropdown, TrialsTopBar, Datepicker },
    directives: { ClickOutside },
    data() {
        return {
            BENCHMARKS,
            BENCHMARKS_CAT,
            benchmark: BENCHMARKS_CAT.global,
            menuSelection: BENCHMARKS.global,
            loading: false,
            date: null,
            maxDate: null,
            teamMembers: null,
            noDataError: false,
            pickerIsOpen: false
        };
    },
    computed: {
        ...mapState('user', ['user', 'onboardingProfile']),
        ...mapState('filter', ['metrics']),
        ...mapState('benchmark', ['benchmarks']),
        ...mapGetters('user', ['isTeam']),
        ...mapGetters('team', { teamList: 'getAllTeamMembers' }),
        ...mapGetters(['isMobile']),
        ...mapGetters('billing', ['isPro']),
        benchmarkName() {
            if (this.menuSelection.category === BENCHMARKS_CAT.global) return 'Global Average';
            else {
                const benchmark = this.onboardingProfile[this.benchmark];
                return CATEGORY_VALUES[benchmark] ? CATEGORY_VALUES[benchmark].label : benchmark.replaceAll('_', ' ');
            }
        },
        nextMonth() {
            return dayjs(this.maxDate).add(1, 'month');
        },
        dateFormat() {
            return dayjs(this.date).format('MMMM YYYY');
        }
    },
    watch: {
        onboardingProfile: {
            immediate: true,
            handler(val, oldVal) {
                if (val && !oldVal) {
                    const allEmpty = Object.keys(BENCHMARKS).every((k) => {
                        if (k === 'global') return true;
                        return !this.onboardingProfile[k];
                    });
                    if (allEmpty) {
                        this.$bus.emit(this.$bus.events.showModal, modalsEnum.benchmark, { isLarge: false, isMedium: true, category: true });
                    } else {
                        this.showPersonalInfoModal();
                    }
                }
            }
        }
    },
    mounted() {
        if (!this.user.config.allowExternalBenchmarking) {
            this.$bus.emit(this.$bus.events.showModal, modalsEnum.benchmark, { isLarge: false, isMedium: true, category: false, onlyComponent: true });
            this.noDataError = true;
        } else {
            this.setDate();
        }
    },
    methods: {
        closePicker() {
            this.pickerIsOpen = false;
        },
        dateSelected(d) {
            this.pickerIsOpen = false;
            const newDate = dayjs.utc(d);
            this.date = newDate.format('YYYY-MM');
            const dateFilter = dateHelpers.getPeriodSpan(newDate, 'month');
            this.setMonth(dateFilter);
        },
        disableDate(d) {
            return dayjs(d).isBefore('2021-05') || dayjs(d).isAfter(this.nextMonth);
        },
        setBenchmark(val) {
            if (this.onboardingProfile) {
                if (!this.onboardingProfile[val.category] && val.category !== BENCHMARKS_CAT.global) {
                    this.$bus.emit(this.$bus.events.showModal, modalsEnum.benchmark, { isLarge: false, isMedium: true, category: true });
                } else {
                    this.menuSelection = val;
                    if (val.category === BENCHMARKS_CAT.global) this.benchmark = BENCHMARKS_CAT.global;
                    else this.benchmark = val.category;
                }
            }
        },
        getUserFilter() {
            return new UsersFilter(this.teamList.map((u) => u.googleUserId));
        },
        setDate(prev = false) {
            const dateSettings = benchmarkUtils.getDateFilter(prev);
            this.maxDate = dateSettings.maxDate;
            this.date = dateSettings.date.format('YYYY-MM');
            this.setMonth(dateSettings.dateFilter);
        },
        setMonth(dateFilter) {
            this.loading = true;
            const filters = { dateFilter: dateFilter };
            if (this.isTeam) filters.usersFilter = this.getUserFilter();
            this.$store
                .dispatch('filter/changeFilters', {
                    page: this.$route.path,
                    filters: filters,
                    metrics: this.isTeam ? METRIC_TYPE.TEAM_BENCHMARKING : METRIC_TYPE.BENCHMARKING,
                    globalSettings: this.$store.state.user.user.permissions(this.$em.constants.USER_PERMISSIONS.canAdvancedFilters)
                })
                .then(() => {
                    const date = dayjs(this.date);
                    this.noDataError = false;
                    const canBenchmarkCategory = this.isPro || this.isTeam || this.user.isTeamMember || this.user.isTrial;
                    this.$store
                        .dispatch('benchmark/fetchBenchmarks', { month: date.get('month') + 1, year: date.get('year'), allCat: canBenchmarkCategory })
                        .catch(() => {
                            this.$bus.emit(this.$bus.events.notification, {
                                notificationStatus: 'danger',
                                text: GENERIC_NOTIFICATION_ERROR_MESSAGE,
                                timeLapse: 0
                            });
                            this.noDataError = true;
                        })
                        .then(() => {
                            this.loading = false;
                        });
                });
        },
        teamChange(teamList) {
            this.teamMembers = teamList;
        },
        showPersonalInfoModal() {
            const personalFieldList = [BENCHMARKS_CAT.country, BENCHMARKS_CAT.use];
            if (this.onboardingProfile.use === 'work') personalFieldList.push(BENCHMARKS_CAT.workArea);
            const profileCompleted = personalFieldList.every((cat) => this.onboardingProfile[cat]);
            if (!profileCompleted) {
                this.$bus.emit(this.$bus.events.showModal, modalsEnum.PersonalOnboarding, { isLarge: false, isMedium: true, category: false, onlyComponent: true });
            }
        }
    }
};
</script>

<style lang="scss" scoped>
$gray-300: #e7eaee;
.border-bottom {
    border-bottom: 1px solid $gray-300;
}

.border-gray {
    border: 1px solid $gray-300 !important;
}

.bg-whitesmoke {
    background-color: whitesmoke;
}

.bg-gray-400 {
    background-color: #d0d5dd;
}

#date-filter::v-deep {
    .monthly-calendar {
        width: 100%;

        .cell {
            &.month {
                width: 16.667%;
            }
        }
    }
}

.month-picker {
    left: -30% !important;
}

.date-value {
    width: 240px;
}
</style>
