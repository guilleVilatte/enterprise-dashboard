<template>
    <div class="h-full flex flex-col">
        <div id="create-notification">
            <alert-name
                :key="componentKeys.nameComponentKey"
                :metric-alerts="metricAlerts"
                :is-open="currentStep.step == 'NAME'"
                :current-alert="currentAlert"
                @set-name="setName"
                @change-step="changeStep(0)"
            ></alert-name>
            <a class="em-icon arrow-down text-gray-300 mt-2 ml-4"></a>
            <alert-rule
                :key="componentKeys.ruleComponentKey"
                :custom-metric="customMetric"
                :current-alert="currentAlert"
                :is-open="currentStep.step == 'RULE'"
                @set-rule="setRule"
                @change-step="changeStep(1)"
            ></alert-rule>
            <a class="em-icon arrow-down text-gray-300 mt-2 ml-4"></a>
            <p class="is-size-9 mt-6 inter has-text-weight-bold text-gray-300-dark">ACTIONS</p>
            <email-action
                :key="componentKeys.actionComponentKey"
                :alert="currentAlert"
                :is-open="currentStep.step == 'ACTIONS'"
                @set-action="setAction"
                @close-action="nextStep()"
                @change-step="changeStep(2)"
            ></email-action>
        </div>
        <div v-if="!missingSteps() && currentStep.step == 'CLOSED'" class="mt-auto">
            <button class="button is-primary-500 mt-4 mb-2" @click="onSave(true)">Save</button>
            <button class="button is-outlined is-primary mt-4 mb-2" @click="onSave(false)">Save and add another</button>
        </div>
    </div>
</template>

<script>
import { mapState } from 'vuex';

import EmailAction from './actions/email_action.vue';
import AlertName from './steps/alert_name.vue';
import AlertRule from './steps/alert_rule.vue';

const STEPS = [
    { step: 'NAME', next: 1, self: 0 },
    { step: 'RULE', next: 2, self: 1 },
    { step: 'ACTIONS', next: 3, self: 2 },
    { step: 'CLOSED', next: 1, self: 3 }
];

export default {
    name: 'Steps',
    components: { EmailAction, AlertName, AlertRule },
    props: {
        customMetric: {
            type: Object,
            default: null
        },
        currentAlert: {
            type: Object,
            default: null
        },
        metricAlerts: {
            type: Array,
            default: null
        }
    },
    data() {
        return {
            currentStep: STEPS[0],
            stepsDone: [],
            STEPS,
            componentKeys: { ruleComponentKey: 0, nameComponentKey: 1, actionComponentKey: 2 },
            alertAction: null
        };
    },
    computed: {
        ...mapState('alerting', ['alerts'])
    },
    mounted() {
        this.stepsDone = this.currentAlert.id ? [true, true, true] : [false, false, false];
    },
    methods: {
        nextStep() {
            this.stepsDone[this.currentStep.self] = true;
            this.currentStep = STEPS[this.currentStep.next];
        },
        changeStep(to) {
            if (this.currentStep.step === STEPS[to].step) this.currentStep = STEPS[3];
            else if (this.stepsDone[to] || this.stepsDone[to - 1] || to === 0) this.currentStep = STEPS[to];
        },
        setName(name) {
            this.$set(this.currentAlert, 'name', name);
            if (this.currentAlert.id) this.saveAlert();
            this.nextStep();
        },
        setRule(rule) {
            this.$set(this.currentAlert, 'triggerValue', rule.value);
            this.$set(this.currentAlert, 'triggerOperator', rule.operator);
            this.$set(this.currentAlert, 'windowInSeconds', rule.window);
            if (this.currentAlert.id) this.saveAlert();
            this.nextStep();
        },
        saveAlert() {
            this.$store.dispatch('alerting/setAlert', this.currentAlert).catch(() => {
                this.$bus.emit(this.$bus.events.notification, {
                    notificationStatus: 'danger',
                    text: 'Oops! Something went wrong. Wait a few minutes and try again or contact us if the problem continues.',
                    timeLapse: 0
                });
            });
        },
        restartSteps() {
            this.stepsDone = [true, false, false];
            for (const key in this.componentKeys) {
                if (key) {
                    this.componentKeys[key] += 1;
                }
            }
        },
        missingSteps() {
            return this.stepsDone.some((elem) => elem === false);
        },
        setAction(action) {
            this.alertAction = action.action;
            this.nextStep();
        },
        onSave(finish) {
            if (!this.currentAlert.id) {
                this.$store.dispatch('alerting/setAlert', this.currentAlert).then(() => {
                    if (this.alertAction) {
                        const actionAlert = this.alerts.filter((alert) => alert.name === this.currentAlert.name && alert.customMetricId === this.currentAlert.customMetricId);
                        this.$store.dispatch('alerting/setEmailAction', { alertId: actionAlert[0].id, action: this.alertAction });
                    }
                    if (!finish) {
                        this.currentStep = STEPS[0];
                        this.stepsDone = [false, false, false];
                        this.alertAction = false;
                        this.restartSteps();
                    }
                    this.$emit('close-detail', finish);
                });
            } else this.$emit('close-detail', finish);
        }
    }
};
</script>

<style lang="scss">
.border-bottom {
    border-bottom: solid 1px #e7eaee;
}

.border {
    border: 1px solid #e7eaee;
}

.button-group {
    bottom: 60px;
}
</style>

<style>
.rotate-45 {
    transform: rotate(90deg);
}
.transition {
    transition: transform 0.25s ease-in-out;
}
.error {
    background-color: #fef5f6 !important;
    border-color: #f5a3ab !important;
}
.confirm:hover {
    background-color: white !important;
    color: #2157d0 !important;
}
</style>
