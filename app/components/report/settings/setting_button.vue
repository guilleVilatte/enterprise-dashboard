<template>
    <div class="mr-2">
        <button
            class="button is-transparent border"
            :class="
                settings[setting]
                    ? 'text-blue-400 hover:text-blue-700 focus:text-blue-700  border-blue-200 focus:border-blue-400'
                    : ' text-blue-200 hover:text-blue-400 focus:text-blue-400 border-blue-200'
            "
        >
            <metric-tooltip
                :metric-name="settingName"
                :description="description[setting]"
                :button-text="buttonText"
                :is-bottom="true"
                class="has-text-weight-normal has-text-centered"
                :help-link="'/settings'"
                :icon-type="icon"
                :setting="true"
            ></metric-tooltip>
        </button>
    </div>
</template>

<script>
import { mapState } from 'vuex';

import { SETTINGS } from '../../../constants/settings';
import MetricTooltip from '../../report/metrics/metric_tooltip';

export default {
    name: 'SettingButton',
    components: { MetricTooltip },
    props: {
        icon: {
            type: String,
            default: ''
        },
        setting: {
            type: String,
            default: ''
        }
    },
    computed: {
        ...mapState('user', ['user']),
        ...mapState('billing', ['customer']),
        canUseSettings() {
            return this.user.permissions(this.$em.constants.USER_PERMISSIONS.canAdvancedFilters);
        },
        settings() {
            return {
                [SETTINGS.workingHours]: this.user.config.businessHoursEnabled && this.canUseSettings,
                [SETTINGS.automatedMessages]: this.user.config.queryGlobalSettings.exclude_automated?.active && this.canUseSettings
            };
        },
        description() {
            return {
                [SETTINGS.workingHours]: `We're ${this.settings[this.setting] ? '' : 'not'} taking into account your ${this.setting.replace('-', ' ')} when calculating Response Time metrics.`,
                [SETTINGS.automatedMessages]: `Automated messages are being ${this.settings[this.setting] ? 'included' : 'excluded'} from all metrics`
            };
        },
        settingName() {
            return this.setting
                .replace('-', ' ')
                .toLowerCase()
                .split(' ')
                .map((word) => word.charAt(0).toUpperCase() + word.substring(1))
                .join(' ');
        },
        buttonText() {
            if (this.settings[this.setting]) return 'Disable';
            else return 'Enable';
        }
    }
};
</script>

<style lang="scss" scoped>
.border {
    border: 1px solid !important;
    &:focus {
        box-shadow: none !important;
    }
}
</style>
