import fs from 'node:fs';
import vue from '@vitejs/plugin-vue';
import path from 'node:path';
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** Only keys from .env* files (never full process.env — breaks `define` on Windows). */
function mergeEnvFromFiles(mode, root) {
    const names = [`.env`, `.env.local`, `.env.${mode}`, `.env.${mode}.local`];
    const merged = {};
    for (const name of names) {
        const filePath = path.join(root, name);
        if (!fs.existsSync(filePath)) continue;
        const content = fs.readFileSync(filePath, 'utf8');
        for (const line of content.split(/\r?\n/)) {
            const trimmed = line.trim();
            if (!trimmed || trimmed.startsWith('#')) continue;
            const eq = trimmed.indexOf('=');
            if (eq === -1) continue;
            const key = trimmed.slice(0, eq).trim();
            let val = trimmed.slice(eq + 1).trim();
            if (
                (val.startsWith('"') && val.endsWith('"')) ||
                (val.startsWith("'") && val.endsWith("'"))
            ) {
                val = val.slice(1, -1);
            }
            merged[key] = val;
        }
    }
    return merged;
}

/** Keys referenced in app JS / Vue as process.env.* */
const DEFINE_KEYS = new Set([
    'ENDPOINT_BACKEND',
    'ENDPOINT_BQIP',
    'ENDPOINT_FRONTEND',
    'STRIPE_KEY',
    'BAREMETRICS_KEY',
    'LOG',
    'GTM_ID',
    'GTM_AUTH',
    'GTM_PREVIEW'
]);

function processEnvDefine(mode, fileEnv) {
    const define = {
        'process.env.NODE_ENV': JSON.stringify(mode === 'production' ? 'production' : 'development'),
        'process.env.CI_COMMIT_SHORT_SHA': JSON.stringify(process.env.CI_COMMIT_SHORT_SHA || '')
    };
    for (const key of DEFINE_KEYS) {
        define[`process.env.${key}`] = JSON.stringify(fileEnv[key] ?? '');
    }
    return define;
}

/** Inline %ENV_KEY% placeholders in index.html (parity with Parcel + Pug). */
function htmlEnvSubstitute(env) {
    return {
        name: 'html-env-substitute',
        transformIndexHtml(html) {
            return html.replace(/%([A-Z0-9_]+)%/g, (_, key) => {
                const v = env[key];
                return v != null && v !== '' ? String(v) : '';
            });
        }
    };
}

export default defineConfig(({ mode }) => {
    const fileEnv = mergeEnvFromFiles(mode, __dirname);

    return {
        root: __dirname,
        // Same folder is imported from app/; Vite forbids importing from publicDir.
        publicDir: false,
        plugins: [
            vue({
                template: {
                    compilerOptions: {
                        compatConfig: {
                            MODE: 2,
                            // Runtime + compile: Vue 2-style filters (| formatDate, etc.)
                            FILTERS: true,
                            // Silence compiler deprecation spam while compat still rewrites templates.
                            // See @vue/compiler-core warnDeprecation(..., val === 'suppress-warning').
                            COMPILER_FILTERS: 'suppress-warning',
                            COMPILER_V_ON_NATIVE: 'suppress-warning',
                            COMPILER_V_BIND_OBJECT_ORDER: 'suppress-warning'
                        }
                    }
                }
            }),
            htmlEnvSubstitute(fileEnv)
        ],
        resolve: {
            extensions: ['.vue', '.mjs', '.js', '.mts', '.ts', '.jsx', '.tsx', '.json'],
            alias: {
                vue: '@vue/compat',
                dayjs: path.resolve(__dirname, 'app/utils/lib_day.js'),
                dayjslib: path.resolve(__dirname, 'node_modules/dayjs'),
                '~bulma': path.resolve(__dirname, 'node_modules/bulma'),
                '~emailmeter-theme': path.resolve(__dirname, 'node_modules/emailmeter-theme'),
                '~bulma-switch': path.resolve(__dirname, 'node_modules/bulma-switch'),
                '~bulma-tooltip': path.resolve(__dirname, 'node_modules/bulma-tooltip'),
                '~bulma-checkradio': path.resolve(__dirname, 'node_modules/bulma-checkradio'),
                // vue-click-outside 1.x: null componentInstance + $isServer throws on Vue 3 compat
                'vue-click-outside': path.resolve(__dirname, 'app/utils/vue_click_outside_compat.js')
            },
            dedupe: ['vue']
        },
        css: {
            preprocessorOptions: {
                scss: {
                    includePaths: [path.resolve(__dirname, 'node_modules')],
                    // emailmeter-theme / Bulma: hsl() sin %, @import, APIs viejas (ruido hasta migrar theme)
                    silenceDeprecations: [
                        'import',
                        'global-builtin',
                        'legacy-js-api',
                        'function-units',
                        'color-functions',
                        'slash-div'
                    ]
                }
            }
        },
        define: processEnvDefine(mode, fileEnv),
        build: {
            outDir: path.resolve(__dirname, 'dist/basic'),
            emptyOutDir: true,
            sourcemap: true,
            rollupOptions: {
                input: path.resolve(__dirname, 'index.html')
            }
        },
        server: {
            port: 8123,
            strictPort: true,
            // Same-origin fetches in dev (avoids CORS / wrong Origin when using 127.0.0.1 vs localhost).
            // Requires dummy API on 8022; leave ENDPOINT_BACKEND empty in .env.development.
            proxy: {
                '/api': { target: 'http://localhost:8022', changeOrigin: true },
                '/bqi': { target: 'http://localhost:8022', changeOrigin: true },
                '/login': { target: 'http://localhost:8022', changeOrigin: true },
                '/wafflejs': { target: 'http://localhost:8022', changeOrigin: true }
            }
        }
    };
});
