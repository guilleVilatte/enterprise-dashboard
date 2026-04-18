<template>
    <div class="is-flex flex-col">
        <div>
            <div class="relative">
                <div class="absolute h-full is-flex items-center pb-6">
                    <div class="w-75 mx-auto has-text-unavailable has-text-centered">
                        <slot></slot>
                    </div>
                </div>
                <img src="../../../../resources/static/images/unavailable-metric.svg" />
            </div>
        </div>
        <div>
            <hr class="mb-2 mt-8" />
            <div>
                <span class="has-text-unavailable has-text-weight-bold is-size-8">Your Insight</span>
                <p class="has-text-unavailable is-size-9">Track your progress with Response Time Trends!</p>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: 'ResponseTimeTrendsMock'
};
</script>

<style lang="scss" scoped>
$margin: 10px;
$tableWidth: 90%;
$rowHeight: 50px;
.w-75 {
    width: 70%;
}
</style>
