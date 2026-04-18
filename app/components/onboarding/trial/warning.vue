<template>
    <div class="bg-gray-900 text-white mx-auto text-xs p-4 rounded" :class="{ 'mb-8': isMobile }">
        <span v-if="!isMobile">
            <div class="flex">
                <span><i class="em-icon notification-warning-full mr-2 mt-1 text-lg"></i></span>
                <span>
                    <p class="m-0 font-bold">{{ mainText }}</p>
                    <p class="m-0">{{ subText }}</p>
                </span>
            </div>
            <a v-if="selectedValue != TEAM_SIZE.sharedMb" class="button mt-4 text-dark bg-white font-bold text-xs" href="https://www.emailmeter.com/cp/request-a-demo-app-onb" target="_blank"
                >Request a Demo</a
            >
        </span>
        <span v-else>
            <p class="font-bold">For teams with over 15 members we recommend our</p>
            <p>Enterprise solution - a customized dashboard to take action where it’s needed most.</p>
        </span>
    </div>
</template>

<script>
import { mapGetters } from 'vuex';

import { TEAM_SIZE } from '../form_data';
export default {
    name: 'TeamSizeWarining',
    props: {
        selectedValue: {
            type: String,
            default: null
        }
    },
    data() {
        return {
            TEAM_SIZE
        };
    },
    computed: {
        ...mapGetters(['isMobile']),
        mainText() {
            if (this.selectedValue === TEAM_SIZE.sharedMb) return 'Individual agent stats for shared inboxes are only available in Enterprise';
            return 'For teams over 15 members we recomend our Enterprise solution';
        },
        subText() {
            if (this.selectedValue === TEAM_SIZE.sharedMb)
                return 'Enterprise Dashboards are custom-built for your team’s unique needs. In the next step, we’ll offer you a free demo to review your setup.';
            return 'A customized dahboard to take action where it’s needed most';
        }
    }
};
</script>

<style scoped>
.bg-gray-900 {
    background-color: #1d1e20;
}
</style>
