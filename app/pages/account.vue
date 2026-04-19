<template>
    <section v-if="shouldSeePage" id="account" class="section">
        <my-account></my-account>
        <invoices></invoices>
    </section>
</template>

<script>
import { mapState } from 'vuex';

import Invoices from '../components/account/invoices.vue';
import MyAccount from '../components/account/my_account.vue';

function handleUrlChange(vm, from, next) {
    const canMyAccountBilling = vm.user.permissions(vm.$em.constants.USER_PERMISSIONS.canMyAccountBilling);
    const isPremiumTrial = vm.user.isTrial;

    if (!canMyAccountBilling && !isPremiumTrial) {
        next('/report');
    }

    vm.shouldSeePage = true;
}

export default {
    components: {
        MyAccount,
        Invoices
    },
    data() {
        return {
            shouldSeePage: false
        };
    },
    computed: {
        ...mapState('user', ['user'])
    },
    beforeRouteEnter(to, from, next) {
        next((vm) => {
            handleUrlChange(vm, from, next);
        });
    },
    beforeRouteUpdate(to, from, next) {
        handleUrlChange(this, from, next);
        next();
    }
};
</script>
