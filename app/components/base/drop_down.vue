<template>
    <div v-click-outside="closeDropdown" class="drop-down">
        <div class="selected-opt rounded relative py-2 px-2 border" :class="isOpen ? 'active bg-blue-200' : 'bg-gray-300'">
            <div class="cursor-pointer rounded flex" @click="openDropdown">
                <p class="flex-1 mr-2 my-auto" :class="selected ? 'text-gray-900' : 'text-gray-600'">{{ selected ? selected : placeholder }}</p>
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

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import ClickOutside from 'vue-click-outside';
const vClickOutside = ClickOutside;
const props = defineProps({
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
});

const emit = defineEmits(['select']);

const isOpen = ref(false);
const searchText = ref('');
const searchInterval = ref(null);

const cleanOptions = computed(() => props.options);

function unsetDynamicinterval() {
    if (!isOpen.value) {
        clearTimeout(searchInterval.value);
    }
}

function openDropdown() {
    isOpen.value = !isOpen.value;
    if (searchInterval.value) unsetDynamicinterval();
}

function selectOption(option) {
    isOpen.value = false;
    emit('select', option);
}

function closeDropdown() {
    isOpen.value = false;
    if (searchInterval.value) unsetDynamicinterval();
}

function setDynamicInterval() {
    if (searchInterval.value) clearTimeout(searchInterval.value);
    searchInterval.value = setInterval(() => {
        searchText.value = '';
    }, 2000);
}

function keyPressListener(e) {
    setDynamicInterval();
    const key = e.key;
    searchText.value += key;
    const optionList = document.querySelectorAll('.options');
    for (const opt of optionList) {
        const name = opt.textContent.slice(0, searchText.value.length);
        if (name.toLowerCase() === searchText.value) {
            opt.scrollIntoView();
            break;
        }
    }
}

onMounted(() => {
    if (props.activeSearch) {
        document.addEventListener('keydown', keyPressListener);
    }
});

onBeforeUnmount(() => {
    if (props.activeSearch) window.removeEventListener('keypress', keyPressListener);
});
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
