<template>
    <div id="benchmark-menu" class="flex background pb-4 pt-2 font-bold text-gray-800">
        <div
            v-for="option in options"
            :key="option.label"
            class="py-2 px-4 font-bol rounded cursor-pointer mr-1 flex-grow text-center gray-hover"
            :class="{ 'bg-gray-400': option.category == activeSelection, 'text-gray-500 bg-gray-400': option.category != BENCHMARKS_CAT.global && !canSelect }"
            @click="setOption(option)"
        >
            {{ option.label }}
        </div>
    </div>
</template>

<script>
import { mapGetters, mapState } from 'vuex';

import { BENCHMARKS, BENCHMARKS_CAT } from '../../constants/benchmarks';
export default {
    props: {
        selected: {
            type: Object,
            default: null,
            notificationSet: false
        }
    },
    data() {
        return {
            BENCHMARKS_CAT
        };
    },
    computed: {
        ...mapState('user', ['user']),
        ...mapGetters('user', ['isTeam']),
        ...mapState('billing', ['customer']),
        ...mapGetters('billing', ['isPro']),
        canSelect() {
            return this.isPro || this.isTeam || this.user.isTrial || this.user.isTeamMember;
        },
        disabled() {
            return this.benchmark !== BENCHMARKS_CAT.global && !this.canSelect;
        },
        activeSelection() {
            return this.selected?.category;
        },
        options() {
            return Object.values(BENCHMARKS);
        }
    },
    methods: {
        setOption(option) {
            if (this.canSelect) this.$emit('option-change', option);
            else if (!this.notificationSet) {
                const message = `<p><b>Benchmarks</b> is a paid feature. <a href="/checkout">Upgrade your account</a> to compare your metrics with professionals similar to you.</p>`; // eslint-disable-line max-len

                this.$bus.emit(this.$bus.events.notification, {
                    notificationStatus: 'warning',
                    text: message,
                    isHtml: true
                });
                this.notificationSet = true;
                setTimeout(() => {
                    this.notificationSet = false;
                }, 5000);
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.background {
    background-color: whitesmoke;
}

.bg-gray-400 {
    background: #d0d5dd !important;
}

.gray-hover:hover {
    background: #e7eaee !important;
}
</style>
