<template>
    <section id="report" class="section">
        <div class="box items-center" :class="{ 'is-flex flex-col': !$store.getters.isMobileOrTablet }">
            <div class="sd:flex-col lg:flex-row" :class="$store.getters.isMobileOrTablet ? 'text-center' : 'is-flex'">
                <img src="../../../resources/static/images/waiting_clock.svg" :class="{ 'mr-8 mb-4': !$store.getters.isMobileOrTablet }" />
                <div class="justify-center" :class="{ 'is-flex flex-col': !$store.getters.isMobileOrTablet }">
                    <h2 class="title is-3">Almost there...</h2>
                    <p>We are still loading data for your account. This may take a few hours if you have a lot of mail.</p>
                    <p>We will send you an email when everything is finished. You can also check the progress below.</p>
                </div>
            </div>
        </div>
    </section>
</template>

<script>
export default {
    name: 'CardBatchLoading'
};
</script>
