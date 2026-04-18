<template>
    <div class="card flex flex-col rounded-md shadow">
        <div class="bg-secondary px-10 py-8 rounded-t-md">
            <img class="image mx-auto" src="../../../resources/static/images/modals/custom_metric.png" />
        </div>
        <div class="has-text-centered py-10 px-10">
            <h1 class="title is-size-5 mb-0">Welcome to Custom Metrics</h1>
            <p class="is-size-6 px-10 text-gray-800">
                Get all your most important insights in one place
            </p>
            <p class="is-size-8 px-16 text-gray-700">Save any combination of filters and users, and then set up a custom Goal or Alert for any changes you consider important.</p>
            <button class="button is-primary px-4 py-2 mt-6 has-text-weight-bold" @click="$bus.emit($bus.events.closeModal)">Create Custom Metric</button>
        </div>
    </div>
</template>

<script>
export default {
    name: 'CustomMetricModal'
};
</script>

<style scoped>
.bg-secondary {
    background-color: #0a1b3e;
}

.image {
    height: 296px;
    width: auto;
    max-width: unset;
}
</style>
