import axios from 'axios';

export const BASE_URL = (process.env.BASE_URL || 'https://missav.ws/id').replace(/\/$/, '');
const PROXY_URL = (process.env.PROXY_URL || '').trim();

const client = axios.create({
  timeout: 15000,
  headers: {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    Accept:
      'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
    'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
    Referer: `${BASE_URL}/`,
    'Sec-Ch-Ua': '"Not/A)Brand";v="8", "Chromium";v="126", "Google Chrome";v="126"',
    'Sec-Ch-Ua-Mobile': '?0',
    'Sec-Ch-Ua-Platform': '"Windows"',
    'Sec-Fetch-Dest': 'document',
    'Sec-Fetch-Mode': 'navigate',
    'Sec-Fetch-Site': 'same-origin',
    'Sec-Fetch-User': '?1',
    'Upgrade-Insecure-Requests': '1',
  },
});

export async function getHtml(url, retries = 2) {
  // Jika PROXY_URL diset di env Vercel (contoh: https://api.scraperapi.com?api_key=KEY&url=)
  const targetUrl = PROXY_URL ? `${PROXY_URL}${encodeURIComponent(url)}` : url;

  let lastErr;
  for (let i = 0; i < retries; i++) {
    try {
      const res = await client.get(targetUrl);
      return res.data;
    } catch (err) {
      lastErr = err;
      if (i < retries - 1) {
        await new Promise((r) => setTimeout(r, 500));
      }
    }
  }
  throw lastErr;
}
