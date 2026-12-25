import axios from 'axios';

export const BASE_URL = (process.env.BASE_URL || 'https://missav.ws/id').replace(/\/$/, '');

const PROXIES = [
  (url) => url, // Coba langsung dulu
  (url) => `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
  (url) => `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`,
  (url) => `https://corsproxy.io/?url=${encodeURIComponent(url)}`,
];

const client = axios.create({
  timeout: 12000,
  headers: {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    Accept:
      'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
    'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
    Referer: `${BASE_URL}/`,
  },
});

export async function getHtml(url) {
  let lastErr;

  for (const buildUrl of PROXIES) {
    try {
      const target = buildUrl(url);
      const res = await client.get(target);
      const html = typeof res.data === 'string' ? res.data : JSON.stringify(res.data);

      // Pastikan bukan halaman challenge Cloudflare / kosong
      if (html && html.length > 500 && !html.includes('Just a moment...')) {
        return html;
      }
      throw new Error('Blocked by Cloudflare challenge');
    } catch (err) {
      lastErr = err;
    }
  }

  throw lastErr || new Error('Semua jalur proxy gagal');
}
