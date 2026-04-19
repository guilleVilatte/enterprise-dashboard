import 'whatwg-fetch';
import './vue_compat_preset.js';

import dayjs from 'dayjs';
import Vue, { createApp } from 'vue';
import { ClientTable } from 'vue-tables-2';

import Root from './app.vue';
import ApexChartCompat from './components/base/apex_chart_compat.vue';
import * as EM_CONSTANTS from './constants/em';
import router from './router/router';
import store from './store/main_store';
import AppBus from './utils/app_bus';
import { registerAppInstance } from './utils/app_globals';
import utils from './utils/utils';
import waffleDefaults from './utils/waffle';

Vue.filter('formatDate', (timestamp, format = 'MMM D, YYYY') => {
    return dayjs
        .unix(timestamp)
        .utc()
        .format(format);
});

Vue.filter('formatCurrency', utils.formatCurrency);

Vue.filter('toFixed', (val, digits = 2) => {
    const isInteger = Number.isInteger(val);
    if (!isInteger) {
        return Number.parseFloat(val).toFixed(digits);
    }
    return val;
});

Vue.filter('pluralize', (word, amount) => (amount > 1 ? `${word}s` : word));

const app = createApp(Root);

registerAppInstance(app);

app.use(router);
app.use(store);
app.component('apexchart', ApexChartCompat);
app.use(ClientTable, {}, false, 'bulma', 'default');

app.config.globalProperties.$bus = new AppBus();
app.config.globalProperties.$em = {
    constants: EM_CONSTANTS
};
app.config.globalProperties.$waffle = waffleDefaults;

app.mount('#app');
