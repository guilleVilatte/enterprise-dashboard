<template>
    <div>
        <p class="text-blue-600 text-xs text-left">Settings:</p>
        <div class="flex">
            <setting-button :icon="'lightning'" :setting="SETTINGS.automatedMessages"></setting-button>
            <setting-button :icon="'business-hours'" :setting="SETTINGS.workingHours"></setting-button>
        </div>
    </div>
</template>

<script>
import { SETTINGS } from '../../../constants/settings';
import SettingButton from './setting_button';
export default {
    name: 'SettingsButtonWraper',
    components: { SettingButton },
    data() {
        return {
            SETTINGS
        };
    }
};
</script>
