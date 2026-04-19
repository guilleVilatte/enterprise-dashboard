import faviconUrl from '../resources/static/favicon/fav_32.svg?url';

const faviconLink = document.createElement('link');
faviconLink.rel = 'icon';
faviconLink.type = 'image/svg+xml';
faviconLink.sizes = '32x32';
faviconLink.href = faviconUrl;
document.head.appendChild(faviconLink);

import './styles/main.scss';

const backend = process.env.ENDPOINT_BACKEND || '';
if (backend) {
    const s = document.createElement('script');
    const base = backend.endsWith('/') ? backend.slice(0, -1) : backend;
    s.src = `${base}/wafflejs`;
    s.async = true;
    document.head.appendChild(s);
} else {
    const s = document.createElement('script');
    s.src = '/wafflejs';
    s.async = true;
    document.head.appendChild(s);
}

import './app.js';
