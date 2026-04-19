/**
 * Must be imported in app.js before vue-tables-2, vue-awesome-swiper, etc.
 * (Those packages call Vue 2 global APIs at module load.) configureCompat in app.js
 * *after* those import lines never runs in time: the imported modules evaluate first.
 */
import { configureCompat } from 'vue';

configureCompat({
    MODE: 2,
    FILTERS: 'suppress-warning',
    GLOBAL_MOUNT: 'suppress-warning',
    GLOBAL_EXTEND: 'suppress-warning',
    OPTIONS_BEFORE_DESTROY: 'suppress-warning',
    OPTIONS_DESTROYED: 'suppress-warning'
});
