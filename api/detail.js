import { scrapeDetail } from "../lib/scraper.js";

export default async function handler(req, res) {
  if (req.method === "OPTIONS") return res.status(200).end();

  const target = (req.query.url || req.query.id || "").trim();
  if (!target) {
    return res.status(400).json({
      ok: false,
      error: "Parameter 'url' atau 'id' wajib diisi",
    });
  }

  try {
    const result = await scrapeDetail(target);
    res.setHeader("Cache-Control", "s-maxage=600, stale-while-revalidate=1200");
    return res.status(200).json({ ok: true, data: result });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err.message || "Terjadi kesalahan saat mengambil detail",
    });
  }
}
