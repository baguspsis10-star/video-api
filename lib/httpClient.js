const DEFAULT_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  Accept:
    "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
  "Accept-Language": "id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7",
  Referer: "https://missav.ws/",
  "sec-ch-ua": '"Google Chrome";v="131", "Chromium";v="131", "Not_A Brand";v="24"',
  "sec-ch-ua-mobile": "?0",
  "sec-ch-ua-platform": '"Windows"',
  "Sec-Fetch-Dest": "document",
  "Sec-Fetch-Mode": "navigate",
  "Sec-Fetch-Site": "same-origin",
  "Sec-Fetch-User": "?1",
  "Upgrade-Insecure-Requests": "1",
};

async function tryFetch(url, headers = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const res = await fetch(url, {
      method: "GET",
      headers,
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    return await res.text();
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchHtml(targetUrl) {
  const encodedUrl = encodeURIComponent(targetUrl);

  const attempts = [
    { name: "direct", url: targetUrl, headers: DEFAULT_HEADERS },
    {
      name: "allorigins",
      url: `https://api.allorigins.win/raw?url=${encodedUrl}`,
      headers: { "User-Agent": DEFAULT_HEADERS["User-Agent"] },
    },
    {
      name: "codetabs",
      url: `https://api.codetabs.com/v1/proxy?quest=${encodedUrl}`,
      headers: { "User-Agent": DEFAULT_HEADERS["User-Agent"] },
    },
  ];

  const errors = [];

  for (const attempt of attempts) {
    try {
      const html = await tryFetch(attempt.url, attempt.headers);
      if (html && html.length > 500) {
        return html;
      }
      errors.push(`${attempt.name}: respons terlalu pendek`);
    } catch (err) {
      errors.push(`${attempt.name}: ${err.message}`);
    }
  }

  throw new Error(`Semua metode gagal mengambil ${targetUrl} -> ${errors.join(" | ")}`);
}
