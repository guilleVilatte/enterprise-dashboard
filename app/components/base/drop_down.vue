<template>
    <div v-click-outside="closeDropdown" class="drop-down">
        <div class="selected-opt rounded relative py-2 px-2 border" :class="isOpen ? 'active bg-blue-200' : 'bg-gray-300'">
            <div class="cursor-pointer rounded flex" @click="openDropdown">
                <p class=" flex-1 mr-2 my-auto" :class="selected ? 'text-gray-900' : 'text-gray-600'">{{ selected ? selected : placeholder }}</p>
                <a class="em-icon float-right text-gray-700 py-2 chevron-down transition" :class="{ 'rotate-45': isOpen }"></a>
            </div>
            <div v-if="isOpen" class="has-background-white rounded absolute z-10 shadow-md option-box mt-3 overflow-x-hidden w-full" :class="{ 'overflow-scroll': options.length > 6 }">
                <div v-for="(option, index) in cleanOptions" :key="option" class="py-2 px-4 cursor-pointer options" :class="{ 'mb-2': index != cleanOptions.length - 1 }" @click="selectOption(option)">
                    <p>{{ option }}</p>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import ClickOutside from 'vue-click-outside';
export default {
    name: 'DropDown',
    directives: { ClickOutside },
    props: {
        options: {
            type: Array,
            required: true
        },
        selected: {
            type: String,
            default: null
        },
        field: {
            type: String,
            default: null
        },
        placeholder: {
            type: String,
            default: ''
        },
        activeSearch: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            isOpen: false,
            searchText: '',
            searchInterval: null
        };
    },
    computed: {
        cleanOptions() {
            return this.options;
        }
    },
    beforeDestroy() {
        if (this.activeSearch) window.removeEventListener('keypress', this.keyPressListener);
    },
    mounted() {
        if (this.activeSearch) {
            document.addEventListener('keydown', this.keyPressListener);
        }
    },
    methods: {
        openDropdown() {
            this.isOpen = !this.isOpen;
            if (this.searchInterval) this.unsetDynamicinterval();
        },
        selectOption(option) {
            this.isOpen = false;
            this.$emit('select', option);
        },
        closeDropdown() {
            this.isOpen = false;
            if (this.searchInterval) this.unsetDynamicinterval();
        },
        setDynamicInterval() {
            if (this.searchInterval) clearTimeout(this.searchInterval);
            this.searchInterval = setInterval(() => {
                this.searchText = '';
            }, 2000);
        },
        unsetDynamicinterval() {
            if (!this.isOpen) {
                clearTimeout(this.searchInterval);
            }
        },
        keyPressListener(e) {
            this.setDynamicInterval();
            const key = e.key;
            this.searchText += key;
            const optionList = document.querySelectorAll('.options');
            for (const opt of optionList) {
                const name = opt.textContent.slice(0, this.searchText.length);
                if (name.toLowerCase() === this.searchText) {
                    opt.scrollIntoView();
                    break;
                }
            }
        }
    }
};
</script>
<style scoped lang="scss">
$primary-500: #2e72f3;
$gray-300: #e7eaee;
$gray-100: #f9fafb;
$sb-200: #abd0fd;
$sb-100: #ecf5fe;
.active {
    background: $sb-100 !important;
    border: 1px solid $sb-200 !important;
}

.option-box {
    right: 0%;
    max-height: 270px;
    min-width: 220px !important;
}

.options:hover {
    background-color: $primary-500 !important;
    color: white;
}

.rotate-45 {
    transform: rotate(180deg);
}
.transition {
    transition: transform 0.25s ease-in-out;
}

.bg-gray-300 {
    background: $gray-100 !important;
}

.border-gray-300 {
    border: 1px solid $gray-300 !important;
}
</style>
