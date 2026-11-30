import * as cheerio from 'cheerio';
import { Op } from 'sequelize';
import FurnitureProduct from '../../models/FurnitureProduct.js';

const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim() || null;
const absolute = (value, base) => { try { return value ? new URL(value, base).href : null; } catch { return null; } };
const first = (...values) => values.map(clean).find(Boolean) || null;
const affiliateFor = (url) => `${process.env.PEPPERFRY_AFFILIATE_BASE || 'https://inr.deals/track?id=hom679214121&src=merchant-detail-backend&campaign=cps'}&url=${encodeURIComponent(url)}`;

function jsonLd($) {
  const items = [];
  $('script[type="application/ld+json"]').each((_, el) => {
    try { const parsed = JSON.parse($(el).contents().text()); items.push(...(Array.isArray(parsed) ? parsed : [parsed])); } catch { /* malformed third-party JSON-LD */ }
  });
  return items.find((item) => item?.['@type'] === 'Product' || (Array.isArray(item?.['@type']) && item['@type'].includes('Product'))) || {};
}

function meta($, key, attr = 'content') { return $(`meta[property="${key}"], meta[name="${key}"]`).first().attr(attr); }

export class FurnitureProductScraperService {
  async extractProductUrls(url, limit = 50) {
    let parsedUrl;
    try { parsedUrl = new URL(url); } catch { throw new Error('Please provide a valid category URL'); }
    let response = await fetch(parsedUrl.href, { headers: { 'User-Agent': 'Mozilla/5.0 Chrome/131.0.0.0 Safari/537.36', Accept: 'text/html,application/xhtml+xml' }, signal: AbortSignal.timeout(20000) });
    let page = response.ok ? await response.text() : '';
    if (!response.ok && [401, 403, 429].includes(response.status)) {
      const fallback = await fetch(`https://r.jina.ai/http://${parsedUrl.href.replace(/^https?:\/\//, '')}`, { headers: { Accept: 'text/plain' }, signal: AbortSignal.timeout(20000) });
      if (fallback.ok) page = await fallback.text();
      else throw new Error(`The category page returned HTTP ${response.status}`);
    } else if (!response.ok) throw new Error(`The category page returned HTTP ${response.status}`);
    const $ = cheerio.load(page); const urls = new Set();
    $('a[href]').each((_, el) => { const href = absolute($(el).attr('href'), parsedUrl.href); if (href && /\/product\/[^/?#]+/i.test(href)) urls.add(href.split('?')[0]); });
    return [...urls].slice(0, Math.min(Math.max(Number(limit) || 50, 1), 100));
  }

  async scrapeCategory(url, { limit = 20, category = null } = {}) {
    const urls = await this.extractProductUrls(url, limit); const imported = []; const failed = [];
    const assignedCategory = category || new URL(url).pathname.match(/\/category\/([^./]+)/i)?.[1] || 'uncategorized';
    for (const productUrl of urls) {
      try { imported.push(await this.scrape(productUrl, { save: true, category: assignedCategory })); }
      catch (error) { failed.push({ url: productUrl, error: error.message }); }
    }
    return { categoryUrl: url, found: urls.length, imported, failed };
  }

  async scrape(url, { save = true, affiliateUrl = null, category = null } = {}) {
    let parsedUrl;
    try { parsedUrl = new URL(url); } catch { throw new Error('Please provide a valid http(s) product URL'); }
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) throw new Error('Only http(s) URLs are supported');

    const browserHeaders = {
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36',
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
      'Accept-Language': 'en-IN,en;q=0.9',
      Referer: `${parsedUrl.origin}/`,
      'Cache-Control': 'no-cache',
    };
    let response = await fetch(parsedUrl.href, { headers: browserHeaders, redirect: 'follow', signal: AbortSignal.timeout(15000) });
    let html = '';
    if (response.ok) {
      html = await response.text();
    } else if ([401, 403, 429].includes(response.status)) {
      // Some merchants block datacenter IPs. Jina Reader is used only as a
      // public-page fallback; the original product URL is always persisted.
      const readerUrl = `https://r.jina.ai/http://${parsedUrl.href.replace(/^https?:\/\//, '')}`;
      const readerResponse = await fetch(readerUrl, { headers: { 'User-Agent': browserHeaders['User-Agent'], Accept: 'text/plain' }, signal: AbortSignal.timeout(20000) });
      if (readerResponse.ok) html = await readerResponse.text();
      else throw new Error(`The product page returned HTTP ${response.status} and its public fallback returned HTTP ${readerResponse.status}`);
    } else {
      throw new Error(`The product page returned HTTP ${response.status}`);
    }
    const $ = cheerio.load(html);
    const product = jsonLd($);
    const offers = Array.isArray(product.offers) ? product.offers[0] : (product.offers || {});
    const image = Array.isArray(product.image) ? product.image[0] : product.image;
    const text = $('body').text();
    const markdownTitle = html.match(/^#{1,2}\s+(.+)$/m)?.[1];
    const markdownImage = html.match(/!\[[^\]]*\]\(([^)]+)\)/)?.[1];
    const markdownPrice = html.match(/(?:₹|INR|Rs\.?)[\s]*([\d,]+(?:\.\d{1,2})?)/i)?.[1];
    const currencyPrice = first(product.price, offers.price, meta($, 'product:price:amount'), $('[itemprop="price"]').first().attr('content'), markdownPrice);
    const numericPrice = currencyPrice ? Number(String(currencyPrice).replace(/[^\d.]/g, '')) : null;
    const merchant = first(product.brand?.name, product.brand, meta($, 'og:site_name')) || parsedUrl.hostname.replace(/^www\./, '').split('.')[0];
    const record = {
      name: first(product.name, meta($, 'og:title'), $('h1').first().text(), markdownTitle) || 'Imported furniture product',
      category: first(category, product.category, $('[itemprop="category"]').first().text(), $('meta[name="category"]').attr('content')),
      color: first(product.color, $('[itemprop="color"]').first().text()),
      material: first(product.material, $('[itemprop="material"]').first().text()),
      style: first($('[data-style]').first().attr('data-style'), $('meta[name="style"]').attr('content')),
      price: Number.isFinite(numericPrice) ? numericPrice : null,
      imageUrl: absolute(first(image, meta($, 'og:image'), $('img').first().attr('src'), markdownImage), parsedUrl.href),
      productUrl: parsedUrl.href,
      affiliateUrl: affiliateUrl || affiliateFor(parsedUrl.href),
      merchant: merchant.slice(0, 100),
      source: 'url_scrape',
      isActive: true,
      lastSyncedAt: new Date(),
      _meta: { description: clean(product.description || meta($, 'description')), pageTitle: clean($('title').text()), bodyLength: text.length },
    };
    if (!save) return record;
    const { _meta, ...persistable } = record;
    const saved = await FurnitureProduct.create(persistable);
    return { ...saved.toJSON(), scrapeMeta: _meta };
  }
  async list({ page = 1, perPage = 25, search = '', category = '' } = {}) {
    const limit = Math.min(Math.max(Number(perPage) || 25, 1), 100); const offset = (Math.max(Number(page) || 1, 1) - 1) * limit;
    const where = {};
    if (search) where.name = { [Op.like]: `%${search}%` };
    if (category) where.category = category;
    const result = await FurnitureProduct.findAndCountAll({ where, limit, offset, order: [['last_synced_at', 'DESC']] });
    return { data: result.rows, meta: { total: result.count, page: Number(page) || 1, perPage: limit } };
  }
}
export default new FurnitureProductScraperService();
