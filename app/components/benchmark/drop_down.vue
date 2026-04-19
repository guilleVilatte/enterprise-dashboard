<template>
    <div id="drop-down">
        <div class="rounded border-none" :class="{ 'select-cat relative rounded border-gray-300 is-capitalized': currentCategory }">
            <div class="cursor-pointer rounded flex border-gray-300" :class="[!isOpen ? 'has-background-white' : 'active', currentCategory ? 'px-4 py-1' : ' px-4 py-2']" @click="isOpen = !isOpen">
                <p class="text-gray-600 flex-1 mr-2 my-auto">{{ placeholder }}</p>
                <a class="em-icon float-right text-gray-700 py-2 chevron-down transition" :class="{ 'rotate-45': isOpen }"></a>
            </div>
            <div v-if="isOpen && !currentCategory" class="has-background-white rounded">
                <div v-for="member in members" :key="member.email" class="my-2 py-2 px-4">
                    <input :id="member" v-model="member.selected" type="checkbox" name="vehicle1" :checked="member.selected" />
                    <label :for="member">{{ member.email }}</label
                    ><br />
                </div>
            </div>
            <div v-if="isOpen && currentCategory" class="has-background-white absolute z-10 category-box shadow-md">
                <div
                    v-for="(benchmark, category, index) in BENCHMARKS"
                    :key="benchmark.label"
                    class="py-3 px-4 cursor-pointer"
                    :class="[canSelectCat || category == BENCHMARKS_CAT.global ? 'cat has-background-white' : 'bg-gray-300', { 'rounded-t': index == 0, 'rounded-b': index == 3 && canSelectCat }]"
                    @click="selectCat(category)"
                >
                    {{ benchmark.label }}
                </div>
                <div v-if="!canSelectCat" class="py-4 px-4 has-background-white rounded-b text-xs">
                    <router-link tag="a" class="font-bold text-gray-900 underline" to="/checkout">Upgrade your account</router-link> and compare your metrics to others with Benchmarks
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { mapGetters, mapState } from 'vuex';

import { BENCHMARKS, BENCHMARKS_CAT } from '././../../constants/benchmarks';
export default {
    props: {
        team: {
            type: Array,
            default: null
        },
        currentCategory: {
            type: String,
            default: null
        }
    },
    data() {
        return {
            isOpen: false,
            members: null,
            selectedMembers: null,
            membersLength: 0,
            BENCHMARKS,
            BENCHMARKS_CAT
        };
    },
    computed: {
        ...mapGetters('team', ['getAllTeamMembers']),
        ...mapState('user', ['user']),
        ...mapGetters('user', ['isTeam']),
        ...mapState('billing', ['customer']),
        ...mapGetters('billing', ['isPro']),
        placeholder() {
            if (this.currentCategory) return this.currentCategory.replace(/([A-Z])/g, ' $1').trim();
            else return `${this.membersLength} selected team members`;
        },
        canSelectCat() {
            return this.isPro || this.isTeam || this.user.isTrial || this.user.isTeamMember;
        }
    },
    watch: {
        members: {
            handler(newVal) {
                this.selected(newVal);
            },
            deep: true
        }
    },
    created() {
        this.members = this.getAllTeamMembers?.map((member) => ({ 'email': member.email, 'selected': true }));
        this.selectedMembers = this.selected(this.members);
    },
    methods: {
        selected(arr) {
            const selected = arr?.filter((m) => m.selected)?.map((m) => m.email);
            this.$emit('team-change', selected);
            this.membersLength = selected.length;
            return selected;
        },
        selectCat(cat) {
            this.isOpen = false;
            this.$emit('change', cat);
        }
    }
};
</script>
<style scoped lang="scss">
$primary-500: #2e72f3;
$gray-300: #e7eaee;
$sb-200: #abd0fd;
$sb-100: #ecf5fe;

.bg-gray-300 {
    background-color: $gray-300;
}

.category-box {
    right: 0%;
    width: 250px !important;
}

.cat:hover {
    background-color: $primary-500 !important;
    color: white;
}

.rotate-45 {
    transform: rotate(180deg);
}
.transition {
    transition: transform 0.25s ease-in-out;
}

.border-gray-300 {
    border: 1px solid $gray-300 !important;
}

.active {
    background: $sb-100 !important;
    border: 1px solid $sb-200 !important;
}
</style>
