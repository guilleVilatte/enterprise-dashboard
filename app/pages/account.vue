<template>
    <section v-if="shouldSeePage" id="account" class="section">
        <my-account></my-account>
        <invoices></invoices>
    </section>
</template>

<script setup>
import { computed, getCurrentInstance, onMounted, ref } from 'vue';
import { onBeforeRouteUpdate, useRouter } from 'vue-router';
import { useStore } from 'vuex';

import Invoices from '../components/account/invoices.vue';
import MyAccount from '../components/account/my_account.vue';

const store = useStore();
const router = useRouter();
const instance = getCurrentInstance();
const em = instance?.proxy?.$em;

const shouldSeePage = ref(false);
const user = computed(() => store.state.user.user);

function canSeeAccount() {
    const canMyAccountBilling = user.value.permissions(em.constants.USER_PERMISSIONS.canMyAccountBilling);
    const isPremiumTrial = user.value.isTrial;
    return canMyAccountBilling || isPremiumTrial;
}

onMounted(() => {
    if (!canSeeAccount()) {
        router.replace('/report');
        return;
    }
    shouldSeePage.value = true;
});

onBeforeRouteUpdate(() => {
    if (!canSeeAccount()) {
        shouldSeePage.value = false;
        return '/report';
    }
    shouldSeePage.value = true;
    return true;
});
</script>
