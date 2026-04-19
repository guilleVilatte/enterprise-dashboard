<template>
    <div id="notification-rule">
        <p class="is-size-9 mt-6 inter has-text-weight-bold text-gray-700">RULE</p>
        <div class="has-background-white border rounded">
            <div class="flex p-2 pl-4 mb-0 border-bottom cursor-pointer" @click="$emit('change-step')">
                <p class="has-text-weight-bold flex-1 leading-loose mb-0">Notification Rule</p>
                <a class="em-icon float-right text-gray-600 p-2 is-size-7 chevron-right transition" :class="{ 'rotate-45 text-gray-900': isOpen }"></a>
            </div>
            <div class="p-4 pb-2 pt-2">
                <p v-if="triggerValue && triggerOperator && windowInSeconds" class="is-size-9 text-gray-700">{{ ruleText }}</p>
                <p v-else class="is-size-9 text-gray-700">Choose what needs to happen with your {{ customMetric.formattedBaseMetric }} metric to set off the notification.</p>
            </div>
            <div v-if="isOpen" class="p-4">
                <div>
                    <label class="is-size-9 text-gray-700 mt-6" for="trigger">Notify me when {{ notifyMeWhenString }}: </label>
                    <div class="border rounded pr-2">
                        <select v-model="triggerOperator" name="trigger" class="is-size-7 px-2 py-2 w-full border-0 outline-none text-gray-700 rounded" @change="formatTimeInputs">
                            <option :value="null" disabled selected hidden>Select Trigger</option>
                            <option v-for="trigger in TRIGGER_OPERATORS" :key="trigger.value" :value="trigger.value">{{ trigger.text }}</option>
                        </select>
                    </div>
                    <span class="flex mt-1">
                        <div v-if="customMetric.isTime" class="flex">
                            <div class="flex border rounded mr-2 px-2">
                                <input
                                    ref="inputTriggerTimeHours"
                                    v-model="triggerTimeHours"
                                    type="number"
                                    min="0"
                                    max="23"
                                    placeholder="HH"
                                    class="w-12 px-0 py-2 input h-full has-background-white text-gray-700 placeholder-gray-600 is-size-7 time-input"
                                    @input="onTimeChange"
                                />
                                <p class="pt-2" :class="!triggerTimeHours ? 'text-white' : 'text-gray-600'">h</p>
                            </div>
                            <div class="flex border rounded px-2">
                                <input
                                    ref="inputTriggerTimeMinutes"
                                    v-model="triggerTimeMinutes"
                                    type="number"
                                    min="0"
                                    max="59"
                                    placeholder="MM"
                                    class="w-12 px-0 py-2 input h-full has-background-white text-gray-700 placeholder-gray-600 is-size-7 time-input"
                                    @input="onTimeChange"
                                />
                                <p class="pt-2" :class="!triggerTimeMinutes ? 'text-white' : 'text-gray-600'">m</p>
                            </div>
                        </div>
                        <div v-else>
                            <input
                                v-model="triggerValue"
                                onkeydown="
                                    if (event.key === '.' || event.key === '-') {
                                        event.preventDefault();
                                    }
                                "
                                class="px-3 py-2 border input text-gray-700 placeholder-gray-600 is-size-7 trigger-value"
                                name="triggerValue"
                                placeholder="Value"
                                type="number"
                                :class="{ 'error text-red-500': valueError }"
                                @input="valueError = false"
                            />
                        </div>
                        <span class="is-size-7 ml-2 mr-2 my-auto h-fit">per</span>
                        <div class="border rounded pr-2 w-full">
                            <select v-model="windowInSeconds" name="window" class="is-size-7 w-full px-1 py-2 border-0 outline-none text-gray-700 rounded" @change="onChangePeriod">
                                <option :value="null" selected hidden>Select Period</option>
                                <option v-for="window in metricWindowOptions" :key="window.value" :value="window.value">{{ window.text }}</option>
                            </select>
                        </div>
                    </span>
                    <p v-if="valueError" class="text-red-500 is-size-9 has-text-weight-bold mt-1">Please use a positive value</p>
                    <p class="is-size-9 text-gray-600 mt-4">Data is checked against your rule at 6am local time everyday.<span v-if="isTeam"> All selected Team Members are included.</span></p>
                    <div class="has-text-right">
                        <button class="button mt-4 mb-2 is-primary is-outlined border border-blue-200 hover:font-bold confirm has-text-weight-bold" :disabled="isRuleStepCompleted()" @click="check()">
                            Confirm
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { mapGetters } from 'vuex';

import { BASE_METRICS } from '../../../../api/parsers/alerting_parser';
import { PERIOD_OPTIONS, TRIGGER_OPERATORS } from '../../setup/alerting_constants';

function secondsToHoursAndMinutes(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds - hours * 3600) / 60);
    return { hours, minutes };
}

export default {
    props: {
        customMetric: {
            type: Object,
            default: null
        },
        isOpen: {
            type: Boolean,
            default: null
        },
        currentAlert: {
            type: Object,
            default: null
        }
    },
    data() {
        return {
            triggerTimeHours: null,
            triggerTimeMinutes: null,
            triggerValue: null,
            triggerOperator: null,
            windowInSeconds: null,
            valueError: false,
            TRIGGER_OPERATORS,
            PERIOD_OPTIONS
        };
    },
    computed: {
        ...mapGetters('user', ['isTeam']),
        isART() {
            return this.customMetric.baseMetric === BASE_METRICS.averageResponseTime.bqiName;
        },
        metricWindowOptions() {
            if (this.isART) {
                return PERIOD_OPTIONS.filter((o) => o.text !== 'Day');
            } else return PERIOD_OPTIONS;
        },
        notifyMeWhenString() {
            if (this.isART) {
                return 'Average Response Time';
            } else return this.customMetric.formattedBaseMetric;
        },
        ruleText() {
            let triggerValue;
            if (this.isART) {
                const { hours, minutes } = secondsToHoursAndMinutes(this.triggerValue);
                triggerValue = `${hours}h ${minutes.toString().padStart(2, '0')}m`;
            } else {
                triggerValue = this.triggerValue;
            }
            if (this.isART) return `When the ${this.getWindow(this.windowInSeconds)}ly ${this.customMetric.formattedBaseMetric} ${this.getTriggerOperator(this.triggerOperator)} ${triggerValue}`;
            else return `When ${this.customMetric.formattedBaseMetric} ${this.getTriggerOperator(this.triggerOperator)} ${triggerValue} per ${this.getWindow(this.windowInSeconds)}`;
        }
    },
    watch: {
        isOpen: {
            handler() {
                this.$nextTick(() => {
                    if (this.isOpen && this.triggerTimeHours !== null && this.triggerTimeMinutes !== null) this.formatTimeInputs();
                });
            },
            immediate: true
        }
    },
    beforeMount() {
        this.$bus.on(this.$bus.events.setAlertWindow, this.setPeriod);
    },
    beforeUnmount() {
        this.$bus.off(this.$bus.events.setAlertWindow, this.setPeriod);
    },
    mounted() {
        if (this.currentAlert.id) {
            this.triggerValue = this.currentAlert.triggerValue;
            if (this.isART) {
                const { hours, minutes } = secondsToHoursAndMinutes(this.triggerValue);
                this.triggerTimeHours = hours;
                this.triggerTimeMinutes = minutes;
                this.$nextTick(() => {
                    this.formatTimeInputs();
                });
            }
            this.triggerOperator = this.currentAlert.triggerOperator;
        }
        if (this.currentAlert.windowInSeconds) this.windowInSeconds = this.currentAlert.windowInSeconds;
        if (this.isART) {
            if (!this.windowInSeconds || this.getWindow(this.windowInSeconds) === 'day') {
                this.windowInSeconds = PERIOD_OPTIONS.find((o) => o.text === 'Week').value;
                this.$bus.emit(this.$bus.events.setAlertWindow, { window: this.windowInSeconds });
            }
        }
    },
    methods: {
        cleanBaseMetric(baseMetric) {
            return baseMetric.name[0].toUpperCase() + baseMetric.name.slice(1);
        },
        check() {
            if (this.triggerValue < 0) this.valueError = true;
            else this.$emit('set-rule', { value: this.triggerValue, operator: this.triggerOperator, window: this.windowInSeconds });
        },
        getTriggerOperator(option) {
            return TRIGGER_OPERATORS.filter((trigger) => trigger.value === option)[0].text.toLowerCase();
        },
        getWindow(option) {
            return PERIOD_OPTIONS.filter((window) => window.value === option)[0].text.toLowerCase();
        },
        isRuleStepCompleted() {
            return !this.triggerValue || !this.windowInSeconds || !this.triggerOperator;
        },
        onChangePeriod() {
            this.$bus.emit(this.$bus.events.setAlertWindow, { window: this.windowInSeconds });
            this.formatTimeInputs();
        },
        setPeriod({ window }) {
            const isWindowAvailable = this.metricWindowOptions.find((o) => o.value === window);
            if (isWindowAvailable) {
                this.windowInSeconds = window;
            } else {
                this.$nextTick(() => {
                    this.$bus.emit(this.$bus.events.setAlertWindow, { window: this.windowInSeconds });
                });
            }
        },
        formatTimeInputs() {
            if (!this.$refs.inputTriggerTimeHours) return;
            let hour = Number.parseInt(`0${this.$refs.inputTriggerTimeHours.value}`);
            let minute = Number.parseInt(`0${this.$refs.inputTriggerTimeMinutes.value}`);
            if (hour < 0) hour = 0;
            if (minute > 59) minute = 59;
            if (minute < 0) minute = 0;
            this.triggerTimeHours = hour;
            this.triggerTimeMinutes = minute;

            this.$nextTick(() => {
                this.$refs.inputTriggerTimeHours.value = hour.toString().padStart(2, '0');
                this.$refs.inputTriggerTimeMinutes.value = minute.toString().padStart(2, '0');
            });
        },
        onTimeChange() {
            if (this.triggerTimeHours === null) this.triggerTimeHours = '00';
            if (this.triggerTimeMinutes === null) this.triggerTimeMinutes = '00';

            this.$nextTick(() => {
                this.formatTimeInputs();
                this.triggerValue = Number.parseInt(this.triggerTimeHours) * 3600 + Number.parseInt(this.triggerTimeMinutes) * 60;
            });
        }
    }
};
</script>
<style scoped lang="scss">
.trigger-value {
    width: 82px;
}
input {
    &:focus {
        background-color: #f5f9ff !important;
    }
}
.time-input {
    &:focus {
        background-color: white !important;
        outline: none;
        box-shadow: none;
        border: none;
    }
}
</style>
