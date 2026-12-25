import * as cheerio from 'cheerio';
import { BASE_URL, getHtml } from './httpClient.js';

function cleanText(str) {
  return str ? str.replace(/\s+/g, ' ').trim() : '';
}

function parseList(html) {
  const $ = cheerio.load(html);
  const items = [];
  const seen = new Set();

  $('.thumbnail').each((_, el) => {
    const $el = $(el);
    const $link = $el.find('a').first();
    const rawHref = $link.attr('href') || '';
    if (!rawHref) return;

    const url = rawHref.startsWith('http')
      ? rawHref
      : `${BASE_URL}${rawHref.startsWith('/') ? '' : '/'}${rawHref}`;

    if (seen.has(url)) return;
    seen.add(url);

    const slug = url.split('/').filter(Boolean).pop() || '';
    const $img = $el.find('img').first();
    const thumbnail =
      $img.attr('data-src') ||
      $img.attr('src') ||
      null;
    const title = cleanText(
      $el.find('.my-2 a, a.text-secondary').first().text() ||
        $img.attr('alt') ||
        $link.attr('title')
    );
    const duration = cleanText(
      $el.find('span.absolute, .duration').first().text()
    ) || null;

    if (title && url) {
      items.push({ title, slug, url, thumbnail, duration });
    }
  });

  return items;
}

export async function scrapeList({ category = 'new', page = 1 } = {}) {
  const targetUrl = `${BASE_URL}/${category}?page=${page}`;
  const html = await getHtml(targetUrl);
  return parseList(html);
}

export async function scrapeSearch({ q, page = 1 } = {}) {
  const targetUrl = `${BASE_URL}/search/${encodeURIComponent(q)}?page=${page}`;
  const html = await getHtml(targetUrl);
  return parseList(html);
}

// Helper sederhana untuk unpack script eval(function(p,a,c,k,e,d)...) jika ditemukan
function unpackStreamUrl(html) {
  const directMatch = html.match(/https?:\/\/[^"'\s]+\.m3u8[^"'\s]*/i);
  if (directMatch) return directMatch[0];

  const packerMatch = html.match(/eval\(function\(p,a,c,k,e,d\)[\s\S]*?\.split\('\|'\)\)\)/);
  if (!packerMatch) return null;

  try {
    const raw = packerMatch[0];
    const partsMatch = raw.match(/\}\('([\s\S]+)',(\d+),(\d+),'([^']+)'\.split\('\|'\)\)\)/);
    if (!partsMatch) return null;

    let [, p, a, c, k] = partsMatch;
    const radix = parseInt(a, 10);
    let count = parseInt(c, 10);
    const dict = k.split('|');

    while (count--) {
      if (dict[count]) {
        const token = count.toString(radix);
        p = p.replace(new RegExp(`\\b${token}\\b`, 'g'), dict[count]);
      }
    }

    const m3u8 = p.match(/https?:\/\/[^"'\s]+\.m3u8[^"'\s]*/i);
    return m3u8 ? m3u8[0] : null;
  } catch {
    return null;
  }
}

export async function scrapeDetail(slugOrUrl) {
  const targetUrl = slugOrUrl.startsWith('http')
    ? slugOrUrl
    : `${BASE_URL}/${slugOrUrl.replace(/^\//, '')}`;

  const html = await getHtml(targetUrl);
  const $ = cheerio.load(html);

  const title = cleanText(
    $('h1').first().text() ||
      $('meta[property="og:title"]').attr('content')
  );
  const thumbnail =
    $('meta[property="og:image"]').attr('content') ||
    $('video').attr('data-poster') ||
    null;
  const description = cleanText(
    $('meta[name="description"]').attr('content') ||
      $('meta[property="og:description"]').attr('content')
  ) || null;

  const tags = [];
  $('a[href*="/genres/"], a[href*="/tags/"]').each((_, el) => {
    const text = cleanText($(el).text());
    if (text && !tags.includes(text)) tags.push(text);
  });

  const releaseDate =
    cleanText($('time').first().attr('datetime') || $('time').first().text()) ||
    null;

  const streamUrl = unpackStreamUrl(html);

  return {
    title,
    url: targetUrl,
    thumbnail,
    description,
    releaseDate,
    tags,
    streamUrl,
  };
}
