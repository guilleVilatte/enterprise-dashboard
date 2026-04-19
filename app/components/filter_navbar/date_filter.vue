<template>
    <base-filter id="date-filter" icon="em-icon date" header="DATE RANGE">
        <template #description>
            <p>
                Select any date range between <b>{{ dataSpan.timestampFrom.format('MMM D, YYYY') }}</b> and
                <b>{{
                    dataSpan.timestampTo
                        .clone()
                        .subtract(1, 'day')
                        .format('MMM D, YYYY')
                }}</b
                >.
                <premium-cta></premium-cta>
            </p>
        </template>
        <template #buttons>
            <div class="buttons flex flex-col justify-left">
                <button class="button justify-start rounded is-small text-left" :class="{ 'is-primary': isNDaysRange(1), 'is-light': !isNDaysRange(1) }" @click="setPeriod(DATES.yesterday)">
                    <b class="mx-2">Yesterday</b> {{ formatDate(DATES.yesterday, false) }}
                </button>
                <button class="button justify-start rounded is-small" :class="{ 'is-primary': isNDaysRange(7), 'is-light': !isNDaysRange(7) }" @click="setPeriod(DATES.sevenDays)">
                    <b class="mx-2">Last 7 days</b> {{ formatDate(DATES.sevenDays) }}
                </button>
                <button class="button justify-start rounded is-small" :class="{ 'is-primary': isNDaysRange(30), 'is-light': !isNDaysRange(30) }" @click="setPeriod(DATES.lastThirty)">
                    <b class="mx-2">Last 30 days</b> {{ formatDate(DATES.lastThirty) }}
                </button>
                <button class="button justify-start rounded is-small" :class="{ 'is-primary': isPastPeriod('lastMonth'), 'is-light': !isPastPeriod('lastMonth') }" @click="setPeriod(DATES.lastMonth)">
                    <b class="mx-2">Last month</b> {{ formatDate(DATES.lastMonth) }}
                </button>
                <button
                    class="button justify-start rounded is-small"
                    :disabled="user.isTrial"
                    :class="{ 'is-primary': isNDaysRange(90), 'is-light': !isNDaysRange(90) }"
                    @click="setPeriod(DATES.lastNinty)"
                >
                    <b class="mx-2">Last 90 days</b> {{ formatDate(DATES.lastNinty) }}
                </button>
                <button
                    class="button justify-start rounded is-small"
                    :disabled="user.isTrial"
                    :class="{ 'is-primary': isNDaysRange(365), 'is-light': !isNDaysRange(365) }"
                    @click="setPeriod(DATES.lastYear)"
                >
                    <b class="mx-2">Last 365 days</b> {{ formatDate(DATES.lastYear, true, true) }}
                </button>
                <button
                    class="button justify-start rounded is-small"
                    :disabled="user.isTrial"
                    :class="{ 'is-primary': isPastPeriod('prevYear'), 'is-light': !isPastPeriod('prevYear') }"
                    @click="setPeriod(DATES.prevYear)"
                >
                    <b class="mx-2">Last year</b> {{ formatDate(DATES.prevYear, true, true) }}
                </button>
            </div>
        </template>
        <template #filter>
            <datepicker
                ref="calendar"
                maximum-view="day"
                :inline="true"
                :use-utc="true"
                wrapper-class="calendar"
                :open-date="openDate"
                :disabled-dates="{ customPredictor: disableDate }"
                :highlighted="currentSpan"
                @input="dateSelected"
            ></datepicker>
        </template>
    </base-filter>
</template>

<script>
import dayjs from 'dayjs';
import Datepicker from 'vuejs3-datepicker';
import { mapState } from 'vuex';

import BaseFilter from './base_filter.vue';
import filtersMixin from './mixins/filters_mixin';
import PremiumCta from './premium_cta.vue';

export default {
    name: 'DateFilter',
    components: {
        BaseFilter,
        Datepicker,
        PremiumCta
    },
    mixins: [filtersMixin],
    props: {
        filter: {
            type: Object,
            default: null
        },
        defaultTeamView: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            currentSpan: {
                from: null,
                to: null
            },
            DATES: {
                yesterday: this.getPastDates(1, 'day'),
                sevenDays: this.getPastDates(7, 'day', true),
                lastThirty: this.getPastDates(30, 'day', true),
                lastMonth: this.getPastDates(1, 'month'),
                lastNinty: this.getPastDates(90, 'day', true),
                lastYear: this.getPastDates(365, 'day', true),
                prevYear: this.getPastDates(1, 'year')
            }
        };
    },
    computed: {
        ...mapState('user', ['user']),
        isEndDateYesterday() {
            const yesterday = dayjs
                .utc()
                .subtract(1, 'day')
                .startOf('day');
            return dayjs(this.currentSpan.to)
                .utc()
                .isSame(yesterday, 'day');
        },
        isLastYear() {
            const yearStart = dayjs
                .utc()
                .subtract(1, 'year')
                .startOf('year');
            const yearEnd = yearStart.clone().endOf('year');
            return (
                dayjs(this.currentSpan.from)
                    .utc()
                    .isSame(yearStart, 'day') &&
                dayjs(this.currentSpan.to)
                    .utc()
                    .isSame(yearEnd, 'day')
            );
        },
        openDate() {
            return this.dataSpan.timestampTo
                .clone()
                .subtract(1, 'day')
                .toDate();
        }
    },
    mounted() {
        if (this.defaultTeamView) this.setPeriodLastMonth();
        this.$nextTick(() => {
            const dateFilter = this.filter ?? this.$store.getters['filter/currentPageFilters']?.dateFilter;

            if (dateFilter && dateFilter.timestampFrom) {
                this.currentSpan = {
                    from: dayjs
                        .unix(dateFilter.timestampFrom)
                        .utc()
                        .toDate(),
                    to: dayjs
                        .unix(dateFilter.timestampTo)
                        .utc()
                        .toDate()
                };
            }
        });
    },
    methods: {
        disableDate(pickedDate) {
            return dayjs(pickedDate).isBefore(this.dataSpan.timestampFrom.clone().add(1, 'day')) || dayjs(pickedDate).isAfter(this.dataSpan.timestampTo.clone().subtract(1, 'day'));
        },
        dateSelected(d) {
            if (!this.currentSpan.from || this.currentSpan.from >= d || this.currentSpan.to >= d) {
                this.currentSpan.from = d;
                this.currentSpan.to = d;
            } else {
                this.currentSpan.to = d;
            }
            this.emitToParent(this.currentSpan);
        },
        setPeriod(period) {
            this.$refs.calendar.clearDate();
            Object.assign(this.currentSpan, period);
            this.$refs.calendar.setPageDate(this.currentSpan.to);
            this.emitToParent(period);
        },
        setPeriodLastMonth() {
            this.$refs.calendar.clearDate();
            this.currentSpan.from = dayjs
                .utc()
                .subtract(1, 'month')
                .startOf('month')
                .toDate();
            this.currentSpan.to = dayjs
                .utc()
                .subtract(1, 'month')
                .endOf('month')
                .toDate();
            this.emitToParent(this.currentSpan);
        },
        isNDaysRange(numberOfDays) {
            const NDaysDurationAsSeconds = numberOfDays * 24 * 60 * 60 - 1;
            const secondsBetweenDates = dayjs
                .utc(this.currentSpan.to)
                .endOf('day')
                .diff(dayjs.utc(this.currentSpan.from).startOf('day'), 'seconds');
            return this.isEndDateYesterday && NDaysDurationAsSeconds === secondsBetweenDates;
        },
        isPastPeriod(period) {
            const currentDateFilter = this.DATES[period];
            return (
                dayjs(this.currentSpan.to)
                    .startOf('day')
                    .isSame(dayjs(currentDateFilter.to).startOf('day')) &&
                dayjs(this.currentSpan.from)
                    .startOf('day')
                    .isSame(dayjs(currentDateFilter.from).startOf('day'))
            );
        },
        getPastDates(amount, period, yesterday = false) {
            const span = {};
            span.from = dayjs
                .utc()
                .subtract(amount, period)
                .startOf(period)
                .toDate();
            if (yesterday) {
                span.to = dayjs
                    .utc()
                    .subtract(1, 'day')
                    .endOf('day')
                    .toDate();
            } else {
                span.to = dayjs()
                    .utc()
                    .subtract(amount, period)
                    .endOf(period)
                    .toDate();
            }
            return span;
        },
        formatDate(date, range = true, year = false) {
            if (!range) return `${dayjs(date.from).format('MMM DD')}`;
            if (!year)
                return `${dayjs(date.from).format('MMM DD')} - ${dayjs(date.to)
                    .subtract(1, 'day')
                    .format('MMM DD')}`;
            return `${dayjs(date.from).format('MMM DD, YYYY')} - ${dayjs(date.to)
                .subtract(1, 'day')
                .format('MMM DD, YYYY')}`;
        }
    }
};
</script>

<style lang="scss" scoped>
@import '../../styles/mixins';
@import '../../styles/variables';

.buttons {
    @include desktop {
        .button {
            width: 100%;

            &:not(:last-child):not(.is-fullwidth) {
                margin-right: 0;
            }
        }
    }
}

.calendar::v-deep {
    .vdp-datepicker__calendar {
        width: 100%;

        .cell {
            height: 30px;
            line-height: 30px;

            &.selected {
                color: #fff;
                background-color: rgba($primary, 1.2) !important;

                &:hover {
                    background-color: rgba($primary, 1.2) !important;
                }
            }
            &.highlighted {
                color: #fff;
                background-color: rgba($primary, 0.6) !important;

                &.highlight-end,
                &.highlight-start {
                    background-color: rgba($primary, 1.2) !important;
                }
            }
        }
    }
}
</style>
