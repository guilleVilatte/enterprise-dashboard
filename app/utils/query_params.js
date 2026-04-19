export function parseQueryString(input) {
    const raw = String(input ?? '')
        .trim()
        .replace(/^\?/, '');
    const params = new URLSearchParams(raw);
    const out = {};
    for (const [k, v] of params.entries()) {
        if (Object.prototype.hasOwnProperty.call(out, k)) {
            const prev = out[k];
            out[k] = Array.isArray(prev) ? prev.concat(v) : [prev, v];
        } else {
            out[k] = v;
        }
    }
    return out;
}

export function stringifyQuery(params) {
    const sp = new URLSearchParams();
    if (!params || typeof params !== 'object') return sp.toString();

    for (const [k, v] of Object.entries(params)) {
        if (v === undefined || v === null || v === '') continue;
        if (Array.isArray(v)) {
            if (v.length === 0) continue;
            // Keep legacy behavior (arrays became comma-separated strings).
            sp.set(k, v.join(','));
        } else {
            sp.set(k, String(v));
        }
    }
    return sp.toString();
}
