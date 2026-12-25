export async function fetchHtml(targetUrl) {
  const apiKey = process.env.ZENROWS_API_KEY;
  if (!apiKey) {
    throw new Error("ZENROWS_API_KEY belum diatur di Environment Variables Vercel");
  }

  const params = new URLSearchParams({
    url: targetUrl,
    apikey: apiKey,
    js_render: "true",
    premium_proxy: "true",
  });

  const zenrowsUrl = `https://api.zenrows.com/v1/?${params.toString()}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);

  try {
    const res = await fetch(zenrowsUrl, {
      method: "GET",
      signal: controller.signal,
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`ZenRows HTTP ${res.status}: ${errText.slice(0, 200)}`);
    }

    return await res.text();
  } finally {
    clearTimeout(timeout);
  }
}
