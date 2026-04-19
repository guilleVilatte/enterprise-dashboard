<template>
    <div id="notification_email_action" class="has-background-white border rounded">
        <div class="flex mb-0 cursor-pointer rounded-t py-2 px-4" :class="{ 'border-bottom': recipients }" @click="$emit('change-step')">
            <p class="has-text-weight-bold flex-1 leading-loose mb-0">Send Email</p>
            <a class="em-icon float-right text-gray-700 py-2 chevron-right transition" :class="{ 'rotate-45': isOpen }"></a>
        </div>
        <div v-if="recipients && !isOpen" :class="{ 'p-2 pl-4': recipients }">
            <p v-if="recipients" class="is-size-9 text-gray-700 recipients-text">{{ recipients }}</p>
        </div>
        <div v-show="isOpen" class="mb-1 cursor-pointer py-2 px-4">
            <div class="is-size-9">
                <p class="text-gray-700 mt-1">Select the recipients and message to be sent when the notification is triggered</p>
                <p class="mb-1 text-gray-800 mt-6 has-text-weight-medium">Recipients</p>
                <textarea
                    ref="emailsInput"
                    v-model="recipients"
                    type="email"
                    class="input has-background-white recipients-input is-size-9 border w-full rounded placeholder-gray-700 text-gray-700"
                    :class="{ 'has-text-danger error': showFixEmailMessage }"
                    placeholder="Type the address you want to include here, you can include multiple addresses separated by commas"
                    @blur="isEmailsInputFocused = false"
                    @focus="isEmailsInputFocused = true"
                ></textarea>
                <p v-if="showFixEmailMessage" class="text-red-500 is-size-9 has-text-weight-bold mt-1">An address isn't formatted correctly! Please double-check</p>
                <p class="mt-4 mb-1 text-gray-800 has-text-weight-medium">Message</p>
                <div class="border rounded">
                    <textarea
                        id="message-area"
                        v-model="message"
                        class="message-area p-2 placeholder-gray-700 text-gray-700 w-full has-background-transparent"
                        placeholder="Type the message you want to include with your notification here"
                        @input="fixMessage = false"
                        @keyup.enter="onMessageEnterClick()"
                    ></textarea>
                    <p class="is-size-9 text-right text-gray-500 pr-3 pb-2" :class="{ 'text-red-500': charsLeft() < 0 }">{{ charsLeft() }} {{ getCharText() }}</p>
                </div>
                <p v-if="charsLeft() < 0" class="text-red-500 is-size-9 has-text-weight-bold mt-1">That’s a bit too long! Please stay under 300 characters</p>
                <div class="has-text-right mt-6">
                    <button class="button mt-4 mb-2 is-primary is-outlined border border-blue-200 confirm has-text-weight-bold" :disabled="isConfirmDisabled" @click="saveAction">Confirm</button>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
const EMAIL_SEPARATOR = /[ ,\n]+/;

export default {
    name: 'EmailActions',
    props: {
        alert: {
            type: Object,
            required: true
        },
        isOpen: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            recipients: '',
            message: null,
            validEmails: false,
            actionData: null,
            actionIsOpen: false,
            actionId: null,
            isEmailsInputFocused: false,
            needsCheck: false
        };
    },
    computed: {
        alertExists() {
            return Boolean(this.alert.id);
        },
        isConfirmDisabled() {
            return !this.recipients || !this.message || this.showFixEmailMessage || this.charsLeft() < 0;
        },
        separatorCount() {
            return ((this.recipients || '').match(EMAIL_SEPARATOR) || []).length;
        },
        emailsList() {
            return this.recipients.split(EMAIL_SEPARATOR);
        },
        cleanEmailsList() {
            return this.recipients.split(EMAIL_SEPARATOR).filter((e) => e.trim() !== '');
        },
        showFixEmailMessage() {
            if (this.needsCheck) {
                const hasPreviousEmailsError = this.emailsList.some((email) => !email.includes('@') || !email.includes('.'));
                if (hasPreviousEmailsError || !this.isEmailsInputFocused) return this.hasEmailsError;
                return false;
            } else return false;
        },
        hasEmailsError() {
            return this.cleanEmailsList.some((email) => !email.includes('@') || !email.includes('.'));
        }
    },
    watch: {
        'emailsList.length': {
            handler(newVal, oldVal) {
                if (oldVal !== newVal) this.needsCheck = true;
                else this.needsCheck = false;
            },
            deep: true
        }
    },
    created() {
        if (this.alertExists) {
            this.$store
                .dispatch('alerting/getEmailAction', this.alert.id)
                .then((action) => {
                    this.actionData = action;
                    if (this.actionData) {
                        if (this.actionData.emails) this.recipients = this.actionData.emails.join(',');
                        this.message = this.actionData.message;
                        this.actionId = this.actionData.id;
                    }
                })
                .catch(() => {
                    this.$bus.emit(this.$bus.events.notification, {
                        notificationStatus: 'danger',
                        text: 'Oops! Something went wrong. Wait a few minutes and try again or contact us if the problem continues.',
                        timeLapse: 0
                    });
                });
        }
    },
    methods: {
        saveAction() {
            if (!this.hasEmailsError) {
                if (this.alert.id) {
                    this.$store.dispatch('alerting/setEmailAction', { alertId: this.alert.id, action: { emails: this.cleanEmailsList, message: this.message, id: this.actionId } });
                    this.$emit('close-action');
                } else {
                    this.$emit('set-action', { action: { emails: this.cleanEmailsList, message: this.message, id: this.actionId } });
                }
            }
        },
        charsLeft() {
            return 300 - (this.message ? this.message.length : 0);
        },
        getCharText() {
            if (this.charsLeft() >= 0) return '/300';
            else return ' characters';
        },
        onMessageEnterClick() {
            if (!this.isConfirmDisabled) {
                this.saveAction();
            }
        }
    }
};
</script>

<style scoped lang="scss">
.recipients-input {
    height: 47px;
    &:focus {
        outline: none;
    }
    &:hover {
        border-color: #e7eaee;
    }
}
.message-area {
    border: none;

    &:focus {
        outline: none;
    }
}

.recipients-text {
    text-overflow: ellipsis;
    overflow: hidden;
}

textarea {
    resize: none;
}

.has-background-transparent {
    background-color: transparent;
}
</style>
