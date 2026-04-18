<template>
    <div>
        <add-team v-if="step == 'addTeam'" :email-list="emailList" @emails-updated="onListChange"></add-team>
        <div v-else-if="step == 'mobile'" class="text-sm">
            <img v-if="image" :src="image" />
            <p :class="{ 'mt-4': image }">
                <b>{{ form[teamSize].title }}</b>
            </p>
            <p>{{ form[teamSize].subtitle }}</p>
            {{ form[teamSize].warning }}
            <warining v-if="form[teamSize].warning"></warining>
        </div>
    </div>
</template>

<script>
import EmailVolume from '../../../resources/static/images/onboarding/images/email_volume.png';
import TeamViewImg from '../../../resources/static/images/onboarding/images/team_view.svg';
import Warining from '../onboarding/trial/warning.vue';
import AddTeam from './trial/add_team.vue';
export default {
    name: 'TrialSteps',
    components: { AddTeam, Warining },
    props: {
        form: {
            type: Object,
            required: true
        },
        step: {
            type: String,
            required: true
        },
        warning: {
            type: Boolean,
            default: false
        },
        emailList: {
            type: Array,
            default: null
        },
        teamSize: {
            type: String,
            default: null
        }
    },
    data() {
        return {
            images: { 'email_volume': EmailVolume, 'team_view': TeamViewImg }
        };
    },
    computed: {
        image() {
            if (this.form[this.teamSize].image) return this.images[this.form[this.teamSize].image];
            else return null;
        }
    },
    methods: {
        onListChange(emails) {
            this.$emit('email-update', emails);
        }
    }
};
</script>

<style lang="scss" scoped>
.input-area {
    height: 228px;
}
</style>
