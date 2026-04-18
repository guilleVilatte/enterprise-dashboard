const { defineConfig } = require('@vue/cli-service');

module.exports = defineConfig(config => {
    // Vue 2 > Vue 3 compatibility mode
    config.resolve.alias.set('vue', '@vue/compat');

    config.module
        .rule('vue')
        .use('vue-loader')
        .loader('vue-loader')
        .tap(options => {
            // Vue 2 > Vue 3 compatibility mode
            return {
                ...options,
                compilerOptions: {
                    compatConfig: {
                        // default everything to Vue 2 behavior
                        MODE: 2
                    }
                }
            };
        });
});
