<template>
    <div class="py-2 has-background-white rounded shadow-md">
        <div id="notification_menu" @mouseleave="setHoverFalse">
            <div class="menu-item-duplicate py-2 px-4 flex items-center pr-20" @mouseover="setHoverIndex(0)" @click="$emit('duplicate')">
                <div class="h-4 w-4 flex m-2">
                    <!-- eslint-disable-next-line vue/no-v-html -->
                    <span class="-mt-3px" v-html="ICONS.duplicate(hoverMenuItemList[0])"></span>
                </div>
                <span class="whitespace-no-wrap">Duplicate notification</span>
            </div>
            <div class="menu-item-delete py-2 px-4 flex items-center pr-20" @mouseover="setHoverIndex(1)" @click="$emit('delete')">
                <div class="h-4 w-4 flex m-2">
                    <!-- eslint-disable-next-line vue/no-v-html -->
                    <span class="-mt-3px" v-html="ICONS.delete(hoverMenuItemList[1])"></span>
                </div>
                <span class="whitespace-no-wrap">Delete notification</span>
            </div>
        </div>
    </div>
</template>

<script>
const ICONS = {
    duplicate: (negative) =>
        // eslint-disable-next-line implicit-arrow-linebreak
        `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9.33333 2.66667H10.8333C11.48 2.66667 12 3.18667 12 3.83333V10.8333C12 11.48 11.48 12 10.8333 12H3.83333C3.18667 12 2.66667 11.48 2.66667 10.8333V9.33333H1.16667C0.52 9.33333 0 8.81333 0 8.16667V1.16667C0 0.52 0.52 0 1.16667 0H8.16667C8.81333 0 9.33333 0.52 9.33333 1.16667V2.66667ZM8 2.66667V1.33333H1.33333V8H2.66667V3.83333C2.66667 3.18667 3.18667 2.66667 3.83333 2.66667H8ZM4 4V10.6667H10.6667V4H4Z" fill="${
            negative ? 'white' : '#3B3D40'
        }"/></svg>`,
    delete: (negative) =>
        // eslint-disable-next-line implicit-arrow-linebreak
        `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4.33398 3.00065V1.66732C4.33398 0.933984 4.93398 0.333984 5.66732 0.333984H8.33398C8.68761 0.333984 9.02674 0.47446 9.27679 0.724509C9.52684 0.974557 9.66732 1.3137 9.66732 1.66732V3.00065H13.0007C13.1775 3.00065 13.347 3.07089 13.4721 3.19591C13.5971 3.32094 13.6673 3.49051 13.6673 3.66732C13.6673 3.84413 13.5971 4.0137 13.4721 4.13872C13.347 4.26375 13.1775 4.33398 13.0007 4.33398H12.334V12.334C12.334 12.6876 12.1935 13.0267 11.9435 13.2768C11.6934 13.5268 11.3543 13.6673 11.0007 13.6673H3.00065C2.64703 13.6673 2.30789 13.5268 2.05784 13.2768C1.80779 13.0267 1.66732 12.6876 1.66732 12.334V4.33398H1.00065C0.82384 4.33398 0.654271 4.26375 0.529246 4.13872C0.404222 4.0137 0.333984 3.84413 0.333984 3.66732C0.333984 3.49051 0.404222 3.32094 0.529246 3.19591C0.654271 3.07089 0.82384 3.00065 1.00065 3.00065H4.33398ZM3.00065 4.33398V12.334H11.0007V4.33398H3.00065ZM8.33398 3.00065V1.66732H5.66732V3.00065H8.33398ZM5.66732 5.66732C5.84413 5.66732 6.0137 5.73756 6.13872 5.86258C6.26375 5.9876 6.33398 6.15717 6.33398 6.33398V10.334C6.33398 10.5108 6.26375 10.6804 6.13872 10.8054C6.0137 10.9304 5.84413 11.0007 5.66732 11.0007C5.49051 11.0007 5.32094 10.9304 5.19591 10.8054C5.07089 10.6804 5.00065 10.5108 5.00065 10.334V6.33398C5.00065 6.15717 5.07089 5.9876 5.19591 5.86258C5.32094 5.73756 5.49051 5.66732 5.66732 5.66732ZM8.33398 5.66732C8.5108 5.66732 8.68036 5.73756 8.80539 5.86258C8.93041 5.9876 9.00065 6.15717 9.00065 6.33398V10.334C9.00065 10.5108 8.93041 10.6804 8.80539 10.8054C8.68036 10.9304 8.5108 11.0007 8.33398 11.0007C8.15717 11.0007 7.9876 10.9304 7.86258 10.8054C7.73756 10.6804 7.66732 10.5108 7.66732 10.334V6.33398C7.66732 6.15717 7.73756 5.9876 7.86258 5.86258C7.9876 5.73756 8.15717 5.66732 8.33398 5.66732Z" fill="${
            negative ? '#FEF5F6' : '#E03E4E'
        }"/></svg>`
};

export default {
    name: 'NotificationMenu',
    data() {
        return {
            ICONS,
            hoverMenuItemList: new Array(2).fill(false)
        };
    },
    methods: {
        setHoverIndex(index) {
            const newValue = new Array(2).fill(false);
            newValue[index] = true;
            this.hoverMenuItemList = newValue;
        },
        setHoverFalse() {
            this.hoverMenuItemList = new Array(2).fill(false);
        }
    }
};
</script>

<style lang="scss" scoped>
@import '../../styles/variables';

$gray-100: #f9fafb;
$gray-800: #3b3d40;

$error-100: #fef5f6;
$error-300: #e03e4e;

.menu-item-duplicate {
    background-color: $gray-100;
    color: $gray-800;

    &:hover {
        background-color: $primary;
        color: white;
    }
}

.menu-item-delete {
    background-color: $gray-100;
    color: $gray-800;

    &:hover {
        background-color: $error-300;
        color: $error-100;
    }
}

.\-mt-3px {
    margin-top: -3px;
}
</style>
