<template>
    <router-link tag="li" :to="{ 'path': pathToFilteredPath(button.path) }" active-class="is-active" class="button my-3 mx-1 py-0 rounded is-size-8">
        <a class="has-text-black">{{ button.title }}</a>
    </router-link>
</template>

<script>
import { mapGetters } from 'vuex';

export default {
    components: {},
    props: {
        button: {
            type: Object,
            required: true
        }
    },
    computed: {
        ...mapGetters('filter', ['pathToFilteredPath'])
    }
};
</script>

<style lang="scss" scoped>
@import '../../styles/variables';

.hover-class {
    &:hover {
        background-color: $secondary-200;
        > a {
            color: $primary-500;
        }
    }
}
.button {
    border: 1px solid #e4e9f1;
    &:hover {
        background-color: $secondary-200;
        > a {
            color: $primary-500 !important;
        }
    }

    &.is-active {
        background-color: $primary-100;
        > a {
            color: $primary-500 !important;
        }

        &:hover {
            background-color: $secondary-200;
        }
    }
}
</style>
