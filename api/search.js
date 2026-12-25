import { scrapeSearch } from "../lib/scraper.js";

export default async function handler(req, res) {
  if (req.method === "OPTIONS") return res.status(200).end();

  const q = (req.query.q || "").trim();
  if (!q) {
    return res.status(400).json({
      ok: false,
      error: "Parameter query 'q' wajib diisi",
    });
  }

  try {
    const page = Math.max(1, parseInt(req.query.page || "1", 10) || 1);
    const result = await scrapeSearch({ q, page });
    res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
    return res.status(200).json({ ok: true, ...result });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err.message || "Terjadi kesalahan saat pencarian",
    });
  }
}
