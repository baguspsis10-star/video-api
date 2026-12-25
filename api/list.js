import { scrapeList } from "../lib/scraper.js";

export default async function handler(req, res) {
  if (req.method === "OPTIONS") return res.status(200).end();

  try {
    const path = req.query.path || "/id/actresses/Suzumori%20Remu";
    const page = Math.max(1, parseInt(req.query.page || "1", 10) || 1);

    const result = await scrapeList({ path, page });
    res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
    return res.status(200).json({ ok: true, ...result });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err.message || "Terjadi kesalahan saat scraping list",
    });
  }
}
