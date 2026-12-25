import { scrapeSearch } from '../lib/scraper.js';

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') return res.status(200).end();

  const q = (req.query.q || '').toString().trim();
  const page = Math.max(1, parseInt(req.query.page || '1', 10) || 1);

  if (!q) {
    return res.status(400).json({
      success: false,
      message: 'Parameter q wajib diisi',
    });
  }

  try {
    const data = await scrapeSearch({ q, page });
    return res.status(200).json({
      success: true,
      query: q,
      page,
      total: data.length,
      data,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Gagal melakukan pencarian',
      error: err.message,
      status: err.response?.status || null,
    });
  }
}
