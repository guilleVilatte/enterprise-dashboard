/**
 * URL del login en el backend (Django o dummy).
 * Con ENDPOINT_BACKEND vacío + Vite en :8123, una ruta relativa /login/basic la resuelve el router de la SPA
 * (catch-all → /) y provoca bucle; en dev usamos siempre el puerto del dummy.
 *
 * @param {string} nextEncoded - resultado de encodeURIComponent(url)
 */
export function getLoginRedirectUrl(nextEncoded) {
    const raw = String(process.env.ENDPOINT_BACKEND ?? '').trim();
    const base = raw.replace(/\/$/, '');
    if (base) {
        return `${base}/login/basic?next=${nextEncoded}`;
    }
    if (import.meta.env.DEV) {
        const port = String(process.env.DUMMY_API_PORT || '8022').trim() || '8022';
        return `http://localhost:${port}/login/basic?next=${nextEncoded}`;
    }
    return `/login/basic?next=${nextEncoded}`;
}
