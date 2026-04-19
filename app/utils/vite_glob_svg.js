/** Maps Vite `import.meta.glob(..., { query: '?url' })` keys to basename → resolved URL (Parcel glob parity). */
export function basenameSvgUrlMap(globImport) {
    const out = {};
    for (const [filePath, url] of Object.entries(globImport)) {
        const base = filePath
            .split(/[/\\]/)
            .pop()
            .replace(/\.svg$/i, '');
        out[base] = url;
    }
    return out;
}
