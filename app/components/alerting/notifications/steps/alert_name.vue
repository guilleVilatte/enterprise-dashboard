<template>
    <div id="notification-name">
        <p class="is-size-9 mt-6 inter text-gray-700 has-text-weight-bold">NOTIFICATION</p>
        <div class="has-background-white border rounded">
            <div class="flex p-2 pl-4 mb-0 border-bottom cursor-pointer" @click="$emit('change-step')">
                <p class="has-text-weight-bold flex-1 leading-loose mb-0">Notification Name</p>
                <a class="em-icon float-right text-gray-600 p-2 is-size-7 chevron-right transition" :class="{ 'rotate-45': isOpen }"></a>
            </div>
            <div v-if="isOpen" class="p-4">
                <p class="is-size-9 text-gray-700 mb-6">Give a different name to each of your notifications so you can easily find them when you need them.</p>
                <label class="is-size-9 text-gray-700 mt-4" for="alertName">Choose a name for your notification</label>
                <input
                    v-model="alertName"
                    class="p-2 text-gray-700 text-justify input w-full border placeholder-gray-500 has-background-secondary-100"
                    :class="{ 'error text-red-500': nameError || nameLength }"
                    placeholder="New Notification"
                    name="alertName"
                    @input="nameError = false"
                    @keyup.enter="onEnterClick()"
                />
                <p v-if="nameError" class="text-red-500 is-size-9 has-text-weight-bold mt-1">You’ve already used this name</p>
                <p v-if="nameLength" class="text-red-500 is-size-9 has-text-weight-bold mt-1">This name is too long! Please choose a shorter name</p>
                <div class="has-text-right">
                    <button
                        class="button mt-4 mb-2 is-primary is-outlined border border-blue-200hover:font-bold confirm has-text-weight-bold"
                        :disabled="!alertName || nameLength"
                        @click="checkName()"
                    >
                        Confirm
                    </button>
                </div>
            </div>
            <div v-else class="is-size-9 p-4 pt-2 pb-2 has-text-grey-darker">{{ currentAlert.name ? currentAlert.name : 'Unnamed Alert' }}</div>
        </div>
    </div>
</template>

<script>
export default {
    props: {
        isOpen: {
            type: Boolean,
            default: null
        },
        metricAlerts: {
            type: Array,
            default: null
        },
        currentAlert: {
            type: Object,
            default: null
        }
    },
    data() {
        return {
            alertName: null,
            nameError: false
        };
    },
    computed: {
        nameLength() {
            if (this.alertName && this.alertName.length > 30) return true;
            else return false;
        }
    },
    mounted() {
        if (this.currentAlert.id) this.alertName = this.currentAlert.name;
    },
    methods: {
        checkName() {
            const nameUsed = this.metricAlerts.some((alert) => alert.name === this.alertName && alert.id !== this.currentAlert.id);
            if (nameUsed) this.nameError = true;
            else this.$emit('set-name', this.alertName);
        },
        onEnterClick() {
            if (this.alertName || this.nameLength) {
                this.checkName();
            }
        }
    }
};
</script>
<style scoped lang="scss">
input {
    &:focus {
        background-color: #f5f9ff !important;
    }
}
</style>
