import * as cheerio from "cheerio";
import { fetchHtml } from "./httpClient.js";

const BASE_URL = "https://missav.ws";

function normalizeUrl(href = "") {
  if (!href) return "";
  if (href.startsWith("http")) return href;
  return `${BASE_URL}${href.startsWith("/") ? "" : "/"}${href}`;
}

function parseVideoList(html) {
  const $ = cheerio.load(html);
  const items = [];
  const seen = new Set();

  $("div.thumbnail, div.group").each((_, el) => {
    const card = $(el);
    const linkEl = card.find("a[href]").first();
    const href = linkEl.attr("href");
    if (!href || seen.has(href)) return;

    const imgEl = card.find("img").first();
    const thumbnail = imgEl.attr("data-src") || imgEl.attr("src") || "";

    const titleEl = card.find("a.text-secondary, div.my-2 a").first();
    const rawTitle =
      titleEl.text() ||
      linkEl.attr("alt") ||
      imgEl.attr("alt") ||
      "";
    const title = rawTitle
      .replace(/<[^>]*>/g, "")
      .replace(/\s+/g, " ")
      .trim();

    if (!title && !thumbnail) return;

    let duration = null;
    card.find("span").each((__, span) => {
      const text = $(span).text().trim();
      if (/^\d{1,2}:\d{2}(:\d{2})?$/.test(text)) {
        duration = text;
        return false; // berhenti setelah ketemu durasi valid
      }
    });

    const url = normalizeUrl(href);
    const slug = href.replace(/\/+$/, "").split("/").pop() || "";

    seen.add(href);
    items.push({
      id: slug,
      title,
      url,
      thumbnail: normalizeUrl(thumbnail),
      duration,
    });
  });

  const hasNext =
    $('a[rel="next"]').length > 0 ||
    $('a:contains("Next"), a:contains("Berikutnya")').length > 0;

  return { items, hasNext };
}

export async function scrapeList({ path = "/id/actresses/Suzumori%20Remu", page = 1 } = {}) {
  const rawPath = path.startsWith("/") ? path : `/${path}`;
  const cleanPath = encodeURI(decodeURI(rawPath));
  const separator = cleanPath.includes("?") ? "&" : "?";
  const url = `${BASE_URL}${cleanPath}${page > 1 ? `${separator}page=${page}` : ""}`;

  const html = await fetchHtml(url);
  const { items, hasNext } = parseVideoList(html);

  return {
    source: url,
    page: Number(page),
    count: items.length,
    hasNext,
    data: items,
  };
}

export async function scrapeSearch({ q, page = 1 }) {
  const encoded = encodeURIComponent(q);
  const url = `${BASE_URL}/id/search/${encoded}${page > 1 ? `?page=${page}` : ""}`;

  const html = await fetchHtml(url);
  const { items, hasNext } = parseVideoList(html);

  return {
    source: url,
    query: q,
    page: Number(page),
    count: items.length,
    hasNext,
    data: items,
  };
}

export async function scrapeDetail(slugOrUrl) {
  const url = slugOrUrl.startsWith("http")
    ? slugOrUrl
    : `${BASE_URL}/id/${slugOrUrl.replace(/^\/+/, "")}`;

  const html = await fetchHtml(url);
  const $ = cheerio.load(html);

  const rawTitle =
    $("h1").first().text().trim() ||
    $('meta[property="og:title"]').attr("content") ||
    "";
  const title = rawTitle
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();

  const description =
    $('meta[property="og:description"]').attr("content") ||
    $('meta[name="description"]').attr("content") ||
    "";
  const thumbnail = $('meta[property="og:image"]').attr("content") || "";

  const metadata = {};
  $("div.space-y-2 div.text-secondary, div.text-secondary").each((_, el) => {
    const label = $(el).find("span").first().text().replace(":", "").trim();
    const values = [];
    $(el)
      .find("a, time")
      .each((__, v) => {
        const text = $(v).text().trim();
        if (text) values.push(text);
      });
    if (label && values.length > 0) {
      metadata[label] = values.length === 1 ? values[0] : values;
    }
  });

  return {
    source: url,
    title,
    description,
    thumbnail,
    metadata,
  };
}
