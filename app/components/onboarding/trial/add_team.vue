<template>
    <div>
        <p class="mb-8 text-sm">
            Email Meter Teams gives you statistics for multiple inboxes. You can see you Team Members stats, but they cannot see each others. <b>Included in your free trial of Email Meter!</b>
        </p>
        <div class="input-area relative">
            <members-input :onboarding="true" @list-change="onListChange"></members-input>
        </div>
        <div class="has-text-grey-dark text-xs rounded mt-6">
            <p>
                To protect your security, we cannot access any email body or attachments.
            </p>
        </div>
    </div>
</template>

<script>
import MembersInput from '../../team/add_members_input.vue';
export default {
    name: 'AddTeam',
    components: { MembersInput },
    methods: {
        onListChange(emails) {
            this.$emit('emails-updated', emails);
        }
    }
};
</script>

<style lang="scss" scoped>
.input-area {
    height: 300px;
}
</style>
