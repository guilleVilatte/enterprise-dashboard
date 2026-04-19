// vite.config.mjs
import fs from "node:fs";
import vue from "file:///C:/Users/guill/OneDrive/Escritorio/Everything/Programing/emailmeter/client-frontend/emailmeter-v3/node_modules/@vitejs/plugin-vue/dist/index.mjs";
import path from "node:path";
import { defineConfig } from "file:///C:/Users/guill/OneDrive/Escritorio/Everything/Programing/emailmeter/client-frontend/emailmeter-v3/node_modules/vite/dist/node/index.js";
import { fileURLToPath } from "node:url";
var __vite_injected_original_import_meta_url = "file:///C:/Users/guill/OneDrive/Escritorio/Everything/Programing/emailmeter/client-frontend/emailmeter-v3/vite.config.mjs";
var __dirname = path.dirname(fileURLToPath(__vite_injected_original_import_meta_url));
function mergeEnvFromFiles(mode, root) {
  const names = [`.env`, `.env.local`, `.env.${mode}`, `.env.${mode}.local`];
  const merged = {};
  for (const name of names) {
    const filePath = path.join(root, name);
    if (!fs.existsSync(filePath)) continue;
    const content = fs.readFileSync(filePath, "utf8");
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if (val.startsWith('"') && val.endsWith('"') || val.startsWith("'") && val.endsWith("'")) {
        val = val.slice(1, -1);
      }
      merged[key] = val;
    }
  }
  return merged;
}
var DEFINE_KEYS = /* @__PURE__ */ new Set([
  "ENDPOINT_BACKEND",
  "ENDPOINT_BQIP",
  "ENDPOINT_FRONTEND",
  "STRIPE_KEY",
  "BAREMETRICS_KEY",
  "LOG",
  "GTM_ID",
  "GTM_AUTH",
  "GTM_PREVIEW"
]);
function processEnvDefine(mode, fileEnv) {
  const define = {
    "process.env.NODE_ENV": JSON.stringify(mode === "production" ? "production" : "development"),
    "process.env.CI_COMMIT_SHORT_SHA": JSON.stringify(process.env.CI_COMMIT_SHORT_SHA || "")
  };
  for (const key of DEFINE_KEYS) {
    define[`process.env.${key}`] = JSON.stringify(fileEnv[key] ?? "");
  }
  return define;
}
function htmlEnvSubstitute(env) {
  return {
    name: "html-env-substitute",
    transformIndexHtml(html) {
      return html.replace(/%([A-Z0-9_]+)%/g, (_, key) => {
        const v = env[key];
        return v != null && v !== "" ? String(v) : "";
      });
    }
  };
}
var vite_config_default = defineConfig(({ mode }) => {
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
              // Templates still use Vue 2 filters (| formatDate, etc.)
              FILTERS: true
            }
          }
        }
      }),
      htmlEnvSubstitute(fileEnv)
    ],
    resolve: {
      extensions: [".vue", ".mjs", ".js", ".mts", ".ts", ".jsx", ".tsx", ".json"],
      alias: {
        vue: "@vue/compat",
        dayjs: path.resolve(__dirname, "app/utils/lib_day.js"),
        dayjslib: path.resolve(__dirname, "node_modules/dayjs"),
        "~bulma": path.resolve(__dirname, "node_modules/bulma"),
        "~emailmeter-theme": path.resolve(__dirname, "node_modules/emailmeter-theme"),
        "~bulma-switch": path.resolve(__dirname, "node_modules/bulma-switch"),
        "~bulma-tooltip": path.resolve(__dirname, "node_modules/bulma-tooltip"),
        "~bulma-checkradio": path.resolve(__dirname, "node_modules/bulma-checkradio")
      },
      dedupe: ["vue"]
    },
    css: {
      preprocessorOptions: {
        scss: {
          includePaths: [path.resolve(__dirname, "node_modules")],
          // emailmeter-theme / Bulma: hsl() sin %, @import, APIs viejas (ruido hasta migrar theme)
          silenceDeprecations: [
            "import",
            "global-builtin",
            "legacy-js-api",
            "function-units",
            "color-functions",
            "slash-div"
          ]
        }
      }
    },
    define: processEnvDefine(mode, fileEnv),
    build: {
      outDir: path.resolve(__dirname, "dist/basic"),
      emptyOutDir: true,
      sourcemap: true,
      rollupOptions: {
        input: path.resolve(__dirname, "index.html")
      }
    },
    server: {
      port: 8123,
      strictPort: true,
      // Same-origin fetches in dev (avoids CORS / wrong Origin when using 127.0.0.1 vs localhost).
      // Requires dummy API on 8022; leave ENDPOINT_BACKEND empty in .env.development.
      proxy: {
        "/api": { target: "http://localhost:8022", changeOrigin: true },
        "/bqi": { target: "http://localhost:8022", changeOrigin: true },
        "/login": { target: "http://localhost:8022", changeOrigin: true },
        "/wafflejs": { target: "http://localhost:8022", changeOrigin: true }
      }
    }
  };
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcubWpzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiQzpcXFxcVXNlcnNcXFxcZ3VpbGxcXFxcT25lRHJpdmVcXFxcRXNjcml0b3Jpb1xcXFxFdmVyeXRoaW5nXFxcXFByb2dyYW1pbmdcXFxcZW1haWxtZXRlclxcXFxjbGllbnQtZnJvbnRlbmRcXFxcZW1haWxtZXRlci12M1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiQzpcXFxcVXNlcnNcXFxcZ3VpbGxcXFxcT25lRHJpdmVcXFxcRXNjcml0b3Jpb1xcXFxFdmVyeXRoaW5nXFxcXFByb2dyYW1pbmdcXFxcZW1haWxtZXRlclxcXFxjbGllbnQtZnJvbnRlbmRcXFxcZW1haWxtZXRlci12M1xcXFx2aXRlLmNvbmZpZy5tanNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL0M6L1VzZXJzL2d1aWxsL09uZURyaXZlL0VzY3JpdG9yaW8vRXZlcnl0aGluZy9Qcm9ncmFtaW5nL2VtYWlsbWV0ZXIvY2xpZW50LWZyb250ZW5kL2VtYWlsbWV0ZXItdjMvdml0ZS5jb25maWcubWpzXCI7aW1wb3J0IGZzIGZyb20gJ25vZGU6ZnMnO1xyXG5pbXBvcnQgdnVlIGZyb20gJ0B2aXRlanMvcGx1Z2luLXZ1ZSc7XHJcbmltcG9ydCBwYXRoIGZyb20gJ25vZGU6cGF0aCc7XHJcbmltcG9ydCB7IGRlZmluZUNvbmZpZyB9IGZyb20gJ3ZpdGUnO1xyXG5pbXBvcnQgeyBmaWxlVVJMVG9QYXRoIH0gZnJvbSAnbm9kZTp1cmwnO1xyXG5cclxuY29uc3QgX19kaXJuYW1lID0gcGF0aC5kaXJuYW1lKGZpbGVVUkxUb1BhdGgoaW1wb3J0Lm1ldGEudXJsKSk7XHJcblxyXG4vKiogT25seSBrZXlzIGZyb20gLmVudiogZmlsZXMgKG5ldmVyIGZ1bGwgcHJvY2Vzcy5lbnYgXHUyMDE0IGJyZWFrcyBgZGVmaW5lYCBvbiBXaW5kb3dzKS4gKi9cclxuZnVuY3Rpb24gbWVyZ2VFbnZGcm9tRmlsZXMobW9kZSwgcm9vdCkge1xyXG4gICAgY29uc3QgbmFtZXMgPSBbYC5lbnZgLCBgLmVudi5sb2NhbGAsIGAuZW52LiR7bW9kZX1gLCBgLmVudi4ke21vZGV9LmxvY2FsYF07XHJcbiAgICBjb25zdCBtZXJnZWQgPSB7fTtcclxuICAgIGZvciAoY29uc3QgbmFtZSBvZiBuYW1lcykge1xyXG4gICAgICAgIGNvbnN0IGZpbGVQYXRoID0gcGF0aC5qb2luKHJvb3QsIG5hbWUpO1xyXG4gICAgICAgIGlmICghZnMuZXhpc3RzU3luYyhmaWxlUGF0aCkpIGNvbnRpbnVlO1xyXG4gICAgICAgIGNvbnN0IGNvbnRlbnQgPSBmcy5yZWFkRmlsZVN5bmMoZmlsZVBhdGgsICd1dGY4Jyk7XHJcbiAgICAgICAgZm9yIChjb25zdCBsaW5lIG9mIGNvbnRlbnQuc3BsaXQoL1xccj9cXG4vKSkge1xyXG4gICAgICAgICAgICBjb25zdCB0cmltbWVkID0gbGluZS50cmltKCk7XHJcbiAgICAgICAgICAgIGlmICghdHJpbW1lZCB8fCB0cmltbWVkLnN0YXJ0c1dpdGgoJyMnKSkgY29udGludWU7XHJcbiAgICAgICAgICAgIGNvbnN0IGVxID0gdHJpbW1lZC5pbmRleE9mKCc9Jyk7XHJcbiAgICAgICAgICAgIGlmIChlcSA9PT0gLTEpIGNvbnRpbnVlO1xyXG4gICAgICAgICAgICBjb25zdCBrZXkgPSB0cmltbWVkLnNsaWNlKDAsIGVxKS50cmltKCk7XHJcbiAgICAgICAgICAgIGxldCB2YWwgPSB0cmltbWVkLnNsaWNlKGVxICsgMSkudHJpbSgpO1xyXG4gICAgICAgICAgICBpZiAoXHJcbiAgICAgICAgICAgICAgICAodmFsLnN0YXJ0c1dpdGgoJ1wiJykgJiYgdmFsLmVuZHNXaXRoKCdcIicpKSB8fFxyXG4gICAgICAgICAgICAgICAgKHZhbC5zdGFydHNXaXRoKFwiJ1wiKSAmJiB2YWwuZW5kc1dpdGgoXCInXCIpKVxyXG4gICAgICAgICAgICApIHtcclxuICAgICAgICAgICAgICAgIHZhbCA9IHZhbC5zbGljZSgxLCAtMSk7XHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgbWVyZ2VkW2tleV0gPSB2YWw7XHJcbiAgICAgICAgfVxyXG4gICAgfVxyXG4gICAgcmV0dXJuIG1lcmdlZDtcclxufVxyXG5cclxuLyoqIEtleXMgcmVmZXJlbmNlZCBpbiBhcHAgSlMgLyBWdWUgYXMgcHJvY2Vzcy5lbnYuKiAqL1xyXG5jb25zdCBERUZJTkVfS0VZUyA9IG5ldyBTZXQoW1xyXG4gICAgJ0VORFBPSU5UX0JBQ0tFTkQnLFxyXG4gICAgJ0VORFBPSU5UX0JRSVAnLFxyXG4gICAgJ0VORFBPSU5UX0ZST05URU5EJyxcclxuICAgICdTVFJJUEVfS0VZJyxcclxuICAgICdCQVJFTUVUUklDU19LRVknLFxyXG4gICAgJ0xPRycsXHJcbiAgICAnR1RNX0lEJyxcclxuICAgICdHVE1fQVVUSCcsXHJcbiAgICAnR1RNX1BSRVZJRVcnXHJcbl0pO1xyXG5cclxuZnVuY3Rpb24gcHJvY2Vzc0VudkRlZmluZShtb2RlLCBmaWxlRW52KSB7XHJcbiAgICBjb25zdCBkZWZpbmUgPSB7XHJcbiAgICAgICAgJ3Byb2Nlc3MuZW52Lk5PREVfRU5WJzogSlNPTi5zdHJpbmdpZnkobW9kZSA9PT0gJ3Byb2R1Y3Rpb24nID8gJ3Byb2R1Y3Rpb24nIDogJ2RldmVsb3BtZW50JyksXHJcbiAgICAgICAgJ3Byb2Nlc3MuZW52LkNJX0NPTU1JVF9TSE9SVF9TSEEnOiBKU09OLnN0cmluZ2lmeShwcm9jZXNzLmVudi5DSV9DT01NSVRfU0hPUlRfU0hBIHx8ICcnKVxyXG4gICAgfTtcclxuICAgIGZvciAoY29uc3Qga2V5IG9mIERFRklORV9LRVlTKSB7XHJcbiAgICAgICAgZGVmaW5lW2Bwcm9jZXNzLmVudi4ke2tleX1gXSA9IEpTT04uc3RyaW5naWZ5KGZpbGVFbnZba2V5XSA/PyAnJyk7XHJcbiAgICB9XHJcbiAgICByZXR1cm4gZGVmaW5lO1xyXG59XHJcblxyXG4vKiogSW5saW5lICVFTlZfS0VZJSBwbGFjZWhvbGRlcnMgaW4gaW5kZXguaHRtbCAocGFyaXR5IHdpdGggUGFyY2VsICsgUHVnKS4gKi9cclxuZnVuY3Rpb24gaHRtbEVudlN1YnN0aXR1dGUoZW52KSB7XHJcbiAgICByZXR1cm4ge1xyXG4gICAgICAgIG5hbWU6ICdodG1sLWVudi1zdWJzdGl0dXRlJyxcclxuICAgICAgICB0cmFuc2Zvcm1JbmRleEh0bWwoaHRtbCkge1xyXG4gICAgICAgICAgICByZXR1cm4gaHRtbC5yZXBsYWNlKC8lKFtBLVowLTlfXSspJS9nLCAoXywga2V5KSA9PiB7XHJcbiAgICAgICAgICAgICAgICBjb25zdCB2ID0gZW52W2tleV07XHJcbiAgICAgICAgICAgICAgICByZXR1cm4gdiAhPSBudWxsICYmIHYgIT09ICcnID8gU3RyaW5nKHYpIDogJyc7XHJcbiAgICAgICAgICAgIH0pO1xyXG4gICAgICAgIH1cclxuICAgIH07XHJcbn1cclxuXHJcbmV4cG9ydCBkZWZhdWx0IGRlZmluZUNvbmZpZygoeyBtb2RlIH0pID0+IHtcclxuICAgIGNvbnN0IGZpbGVFbnYgPSBtZXJnZUVudkZyb21GaWxlcyhtb2RlLCBfX2Rpcm5hbWUpO1xyXG5cclxuICAgIHJldHVybiB7XHJcbiAgICAgICAgcm9vdDogX19kaXJuYW1lLFxyXG4gICAgICAgIC8vIFNhbWUgZm9sZGVyIGlzIGltcG9ydGVkIGZyb20gYXBwLzsgVml0ZSBmb3JiaWRzIGltcG9ydGluZyBmcm9tIHB1YmxpY0Rpci5cclxuICAgICAgICBwdWJsaWNEaXI6IGZhbHNlLFxyXG4gICAgICAgIHBsdWdpbnM6IFtcclxuICAgICAgICAgICAgdnVlKHtcclxuICAgICAgICAgICAgICAgIHRlbXBsYXRlOiB7XHJcbiAgICAgICAgICAgICAgICAgICAgY29tcGlsZXJPcHRpb25zOiB7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIGNvbXBhdENvbmZpZzoge1xyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgTU9ERTogMixcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIC8vIFRlbXBsYXRlcyBzdGlsbCB1c2UgVnVlIDIgZmlsdGVycyAofCBmb3JtYXREYXRlLCBldGMuKVxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgRklMVEVSUzogdHJ1ZVxyXG4gICAgICAgICAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICB9KSxcclxuICAgICAgICAgICAgaHRtbEVudlN1YnN0aXR1dGUoZmlsZUVudilcclxuICAgICAgICBdLFxyXG4gICAgICAgIHJlc29sdmU6IHtcclxuICAgICAgICAgICAgZXh0ZW5zaW9uczogWycudnVlJywgJy5tanMnLCAnLmpzJywgJy5tdHMnLCAnLnRzJywgJy5qc3gnLCAnLnRzeCcsICcuanNvbiddLFxyXG4gICAgICAgICAgICBhbGlhczoge1xyXG4gICAgICAgICAgICAgICAgdnVlOiAnQHZ1ZS9jb21wYXQnLFxyXG4gICAgICAgICAgICAgICAgZGF5anM6IHBhdGgucmVzb2x2ZShfX2Rpcm5hbWUsICdhcHAvdXRpbHMvbGliX2RheS5qcycpLFxyXG4gICAgICAgICAgICAgICAgZGF5anNsaWI6IHBhdGgucmVzb2x2ZShfX2Rpcm5hbWUsICdub2RlX21vZHVsZXMvZGF5anMnKSxcclxuICAgICAgICAgICAgICAgICd+YnVsbWEnOiBwYXRoLnJlc29sdmUoX19kaXJuYW1lLCAnbm9kZV9tb2R1bGVzL2J1bG1hJyksXHJcbiAgICAgICAgICAgICAgICAnfmVtYWlsbWV0ZXItdGhlbWUnOiBwYXRoLnJlc29sdmUoX19kaXJuYW1lLCAnbm9kZV9tb2R1bGVzL2VtYWlsbWV0ZXItdGhlbWUnKSxcclxuICAgICAgICAgICAgICAgICd+YnVsbWEtc3dpdGNoJzogcGF0aC5yZXNvbHZlKF9fZGlybmFtZSwgJ25vZGVfbW9kdWxlcy9idWxtYS1zd2l0Y2gnKSxcclxuICAgICAgICAgICAgICAgICd+YnVsbWEtdG9vbHRpcCc6IHBhdGgucmVzb2x2ZShfX2Rpcm5hbWUsICdub2RlX21vZHVsZXMvYnVsbWEtdG9vbHRpcCcpLFxyXG4gICAgICAgICAgICAgICAgJ35idWxtYS1jaGVja3JhZGlvJzogcGF0aC5yZXNvbHZlKF9fZGlybmFtZSwgJ25vZGVfbW9kdWxlcy9idWxtYS1jaGVja3JhZGlvJylcclxuICAgICAgICAgICAgfSxcclxuICAgICAgICAgICAgZGVkdXBlOiBbJ3Z1ZSddXHJcbiAgICAgICAgfSxcclxuICAgICAgICBjc3M6IHtcclxuICAgICAgICAgICAgcHJlcHJvY2Vzc29yT3B0aW9uczoge1xyXG4gICAgICAgICAgICAgICAgc2Nzczoge1xyXG4gICAgICAgICAgICAgICAgICAgIGluY2x1ZGVQYXRoczogW3BhdGgucmVzb2x2ZShfX2Rpcm5hbWUsICdub2RlX21vZHVsZXMnKV0sXHJcbiAgICAgICAgICAgICAgICAgICAgLy8gZW1haWxtZXRlci10aGVtZSAvIEJ1bG1hOiBoc2woKSBzaW4gJSwgQGltcG9ydCwgQVBJcyB2aWVqYXMgKHJ1aWRvIGhhc3RhIG1pZ3JhciB0aGVtZSlcclxuICAgICAgICAgICAgICAgICAgICBzaWxlbmNlRGVwcmVjYXRpb25zOiBbXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICdpbXBvcnQnLFxyXG4gICAgICAgICAgICAgICAgICAgICAgICAnZ2xvYmFsLWJ1aWx0aW4nLFxyXG4gICAgICAgICAgICAgICAgICAgICAgICAnbGVnYWN5LWpzLWFwaScsXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICdmdW5jdGlvbi11bml0cycsXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICdjb2xvci1mdW5jdGlvbnMnLFxyXG4gICAgICAgICAgICAgICAgICAgICAgICAnc2xhc2gtZGl2J1xyXG4gICAgICAgICAgICAgICAgICAgIF1cclxuICAgICAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgfVxyXG4gICAgICAgIH0sXHJcbiAgICAgICAgZGVmaW5lOiBwcm9jZXNzRW52RGVmaW5lKG1vZGUsIGZpbGVFbnYpLFxyXG4gICAgICAgIGJ1aWxkOiB7XHJcbiAgICAgICAgICAgIG91dERpcjogcGF0aC5yZXNvbHZlKF9fZGlybmFtZSwgJ2Rpc3QvYmFzaWMnKSxcclxuICAgICAgICAgICAgZW1wdHlPdXREaXI6IHRydWUsXHJcbiAgICAgICAgICAgIHNvdXJjZW1hcDogdHJ1ZSxcclxuICAgICAgICAgICAgcm9sbHVwT3B0aW9uczoge1xyXG4gICAgICAgICAgICAgICAgaW5wdXQ6IHBhdGgucmVzb2x2ZShfX2Rpcm5hbWUsICdpbmRleC5odG1sJylcclxuICAgICAgICAgICAgfVxyXG4gICAgICAgIH0sXHJcbiAgICAgICAgc2VydmVyOiB7XHJcbiAgICAgICAgICAgIHBvcnQ6IDgxMjMsXHJcbiAgICAgICAgICAgIHN0cmljdFBvcnQ6IHRydWUsXHJcbiAgICAgICAgICAgIC8vIFNhbWUtb3JpZ2luIGZldGNoZXMgaW4gZGV2IChhdm9pZHMgQ09SUyAvIHdyb25nIE9yaWdpbiB3aGVuIHVzaW5nIDEyNy4wLjAuMSB2cyBsb2NhbGhvc3QpLlxyXG4gICAgICAgICAgICAvLyBSZXF1aXJlcyBkdW1teSBBUEkgb24gODAyMjsgbGVhdmUgRU5EUE9JTlRfQkFDS0VORCBlbXB0eSBpbiAuZW52LmRldmVsb3BtZW50LlxyXG4gICAgICAgICAgICBwcm94eToge1xyXG4gICAgICAgICAgICAgICAgJy9hcGknOiB7IHRhcmdldDogJ2h0dHA6Ly9sb2NhbGhvc3Q6ODAyMicsIGNoYW5nZU9yaWdpbjogdHJ1ZSB9LFxyXG4gICAgICAgICAgICAgICAgJy9icWknOiB7IHRhcmdldDogJ2h0dHA6Ly9sb2NhbGhvc3Q6ODAyMicsIGNoYW5nZU9yaWdpbjogdHJ1ZSB9LFxyXG4gICAgICAgICAgICAgICAgJy9sb2dpbic6IHsgdGFyZ2V0OiAnaHR0cDovL2xvY2FsaG9zdDo4MDIyJywgY2hhbmdlT3JpZ2luOiB0cnVlIH0sXHJcbiAgICAgICAgICAgICAgICAnL3dhZmZsZWpzJzogeyB0YXJnZXQ6ICdodHRwOi8vbG9jYWxob3N0OjgwMjInLCBjaGFuZ2VPcmlnaW46IHRydWUgfVxyXG4gICAgICAgICAgICB9XHJcbiAgICAgICAgfVxyXG4gICAgfTtcclxufSk7XHJcbiJdLAogICJtYXBwaW5ncyI6ICI7QUFBMmUsT0FBTyxRQUFRO0FBQzFmLE9BQU8sU0FBUztBQUNoQixPQUFPLFVBQVU7QUFDakIsU0FBUyxvQkFBb0I7QUFDN0IsU0FBUyxxQkFBcUI7QUFKZ1MsSUFBTSwyQ0FBMkM7QUFNL1csSUFBTSxZQUFZLEtBQUssUUFBUSxjQUFjLHdDQUFlLENBQUM7QUFHN0QsU0FBUyxrQkFBa0IsTUFBTSxNQUFNO0FBQ25DLFFBQU0sUUFBUSxDQUFDLFFBQVEsY0FBYyxRQUFRLElBQUksSUFBSSxRQUFRLElBQUksUUFBUTtBQUN6RSxRQUFNLFNBQVMsQ0FBQztBQUNoQixhQUFXLFFBQVEsT0FBTztBQUN0QixVQUFNLFdBQVcsS0FBSyxLQUFLLE1BQU0sSUFBSTtBQUNyQyxRQUFJLENBQUMsR0FBRyxXQUFXLFFBQVEsRUFBRztBQUM5QixVQUFNLFVBQVUsR0FBRyxhQUFhLFVBQVUsTUFBTTtBQUNoRCxlQUFXLFFBQVEsUUFBUSxNQUFNLE9BQU8sR0FBRztBQUN2QyxZQUFNLFVBQVUsS0FBSyxLQUFLO0FBQzFCLFVBQUksQ0FBQyxXQUFXLFFBQVEsV0FBVyxHQUFHLEVBQUc7QUFDekMsWUFBTSxLQUFLLFFBQVEsUUFBUSxHQUFHO0FBQzlCLFVBQUksT0FBTyxHQUFJO0FBQ2YsWUFBTSxNQUFNLFFBQVEsTUFBTSxHQUFHLEVBQUUsRUFBRSxLQUFLO0FBQ3RDLFVBQUksTUFBTSxRQUFRLE1BQU0sS0FBSyxDQUFDLEVBQUUsS0FBSztBQUNyQyxVQUNLLElBQUksV0FBVyxHQUFHLEtBQUssSUFBSSxTQUFTLEdBQUcsS0FDdkMsSUFBSSxXQUFXLEdBQUcsS0FBSyxJQUFJLFNBQVMsR0FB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
