<template>
    <div class="mt-4 md:mt-24 mb-4 md:mb-8">
        <div class="text-left md:text-center pl-2">
            <h1 class="is-size-4 has-text-weight-bold is-capitalized is-2 mb-2 w-4/5 md:w-full">Create your Custom Metric</h1>
            <p class="is-size-6">Who do you want to include in your Custom Metric?</p>
        </div>
        <div class="mt-4 mx-auto max-w-4xl">
            <div class="mb-2 rounded-md border border-solid border-gray-200 shadow">
                <div class="flex items-center px-6 py-5 has-background-gray-100 rounded-md">
                    <p class="flex-1 is-size-5 has-text-weight-bold m-0">{{ metricName }} mailboxes</p>
                </div>
                <div class="has-background-gray-100">
                    <hr class="m-0 has-background-gray-300" />
                    <div class="flex flex-col p-6">
                        <b class="m-0 has-text-grey-darker is-size-7 has-text-weight-normal"> Select the users (mailboxes) you’d like to include in this Custom Metric</b>
                        <div class="mt-4">
                            <div class="shadow-container rounded-t-md px-4 py-2">
                                <div class="w-full relative search-box rounded-md cursor-text" @click="$refs.searchInput.focus()">
                                    <span class="absolute top-1 left-1">
                                        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path
                                                d="M12.5994 11.4167L17.0911 15.9167C17.2266 16.0771 17.2965 16.2826 17.287 16.4924C17.2774 16.7021 17.189 16.9005 17.0396 17.0478C16.8901 17.1952 16.6904 17.2808 16.4806 17.2874C16.2708 17.2939 16.0662 17.2211 15.9078 17.0833L11.4244 12.6C10.085 13.6405 8.3994 14.1313 6.71079 13.9726C5.02218 13.8139 3.45754 13.0176 2.33547 11.7457C1.21339 10.4739 0.618251 8.82223 0.671224 7.127C0.724197 5.43177 1.4213 3.82047 2.62059 2.62117C3.81989 1.42188 5.43119 0.724777 7.12642 0.671804C8.82164 0.618831 10.4733 1.21397 11.7452 2.33605C13.017 3.45812 13.8133 5.02276 13.9721 6.71137C14.1308 8.39998 13.6399 10.0856 12.5994 11.425V11.4167ZM7.33276 12.3333C8.65885 12.3333 9.93062 11.8066 10.8683 10.8689C11.806 9.9312 12.3328 8.65943 12.3328 7.33334C12.3328 6.00726 11.806 4.73549 10.8683 3.79781C9.93062 2.86013 8.65885 2.33334 7.33276 2.33334C6.00668 2.33334 4.73491 2.86013 3.79723 3.79781C2.85955 4.73549 2.33276 6.00726 2.33276 7.33334C2.33276 8.65943 2.85955 9.9312 3.79723 10.8689C4.73491 11.8066 6.00668 12.3333 7.33276 12.3333Z"
                                                fill="#7B838E"
                                            ></path>
                                        </svg>
                                    </span>
                                    <input
                                        ref="searchInput"
                                        v-model="searchTerm"
                                        placeholder="Search user"
                                        class="w-full ml-6 background-transparent border-0 outline-none"
                                        type="text"
                                        @input="onSearch"
                                    />
                                </div>
                            </div>
                            <div class="shadow-container rounded-b-md px-6 py-2">
                                <div v-for="member in componentTeamMembers" :key="member.email" class="my-2 flex items-center">
                                    <checkbox v-model="checked[member.email]"></checkbox>
                                    <span class="ml-4">{{ member.email }}</span>
                                </div>
                            </div>
                        </div>
                        <div class="flex mt-8">
                            <span href="#" class="has-text-primary has-text-weight-bold cursor-pointer" @click="fill(true)">Select all</span>
                            <span class="ml-4 has-text-weight-bold cursor-pointer" @click="fill(false)">Clear all</span>
                        </div>
                    </div>
                    <hr class="m-0 has-background-gray-300" />
                    <div class="p-6 flex-wrap md:flex">
                        <p class="flex-1 is-size-8 has-text-grey-dark">
                            Do you want to expand or edit your team?<br /><a href="/settings/team-management" target="_blank" class="has-text-weight-bold" @click="onGoToTeamManagement"
                                >Go to Team Management</a
                            >
                        </p>
                        <span class="flex mt-4 md:mt-0">
                            <button class="button is-white has-text-black has-text-weight-bold ml-auto px-4 mr-2" @click="$emit('back')">Back</button>
                            <button class="button is-primary has-background-sb-500 has-text-weight-bold" :disabled="selectedEmails.length === 0" @click="onButtonClick">Include Selected Users</button>
                        </span>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import Checkbox from './checkbox.vue';

export default {
    name: 'TeamMembers',
    components: { Checkbox },
    props: {
        teamMembers: {
            type: Array,
            required: true
        },
        metricName: {
            type: String,
            required: true
        },
        teamParams: {
            type: Array,
            default: null
        }
    },
    data() {
        return {
            checked: null,
            searchTerm: '',
            componentTeamMembers: null
        };
    },
    computed: {
        selectedEmails() {
            return Object.keys(this.checked)
                .filter((email) => this.checked[email])
                .map((email) => this.teamMembers.find((tm) => tm.email === email));
        }
    },
    watch: {
        teamMembers: {
            handler() {
                this.componentTeamMembers = [...this.teamMembers];
                this.checked = this.teamMembers.reduce((acc, m) => Object.assign({}, acc, { [m.email]: false }), {});
            },
            immediate: true
        }
    },
    mounted() {
        window.onpopstate = (event) => {
            if (event.state) this.$emit('back');
        };
        this.$emit('set-previous', 'metricName');
    },
    beforeMount() {
        if (this.teamParams) {
            this.teamParams.forEach((member) => {
                this.$set(this.checked, member.email, true);
            });
        }
    },
    methods: {
        onButtonClick() {
            if (Object.values(this.checked).length === 20) {
                this.$bus.emit(this.$bus.events.notification, {
                    notificationStatus: 'danger',
                    text: 'You can only select 20 members at most.',
                    timeLapse: 0
                });
            } else if (Object.values(this.checked).some(Boolean) > 0) {
                this.$emit('team-members', this.selectedEmails);
            }
        },
        fill(value) {
            this.checked = Object.keys(this.checked).reduce((acc, email) => Object.assign({}, acc, { [email]: value }), {});
        },
        onGoToTeamManagement() {
            window.dataLayer.push({
                event: 'goToTeamManagement'
            });
        },
        onSearch() {
            this.componentTeamMembers = this.teamMembers.filter((m) => m.email.includes(this.searchTerm));
        }
    }
};
</script>

<style scoped>
.shadow-container {
    background: #f3f4f6;
    box-shadow: inset 0px 2px 4px rgba(0, 0, 0, 0.06);
}

.background-transparent {
    background-color: transparent;
    /* background-color: red; */
}

.search-box {
    background: #f9fafb;
    border: 1px solid #e7eaee;
}
</style>
