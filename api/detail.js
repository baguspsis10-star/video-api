import { scrapeDetail } from '../lib/scraper.js';

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') return res.status(200).end();

  const target = (req.query.url || req.query.slug || '').toString().trim();

  if (!target) {
    return res.status(400).json({
      success: false,
      message: 'Parameter slug atau url wajib diisi',
    });
  }

  try {
    const data = await scrapeDetail(target);
    return res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Gagal mengambil detail video',
      error: err.message,
      status: err.response?.status || null,
    });
  }
}
