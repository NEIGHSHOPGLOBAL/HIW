/**
 * ProductMatchService — matches Gemini's AI-suggested shopping list against the
 * real product catalogue (IMAGE_ENGINE.md §4 Step 6 / §6.1).
 *
 * Two catalogues are searched together:
 *  - `products`           — small, curated, admin-managed catalogue (20 seeded items).
 *  - `furniture_products` — larger affiliate catalogue (ingested from olddata/).
 *
 * Important: a category/keyword match here is a *text* match, not a visual
 * confirmation that the generated image actually contains that product (see
 * IMAGE_ENGINE.md §6.1 — "generation reference" vs "visual match result").
 * Unmatched items are never dropped — they're returned with `matched: false`
 * and the AI's own price estimate, so the shopping list never silently hides
 * AI-invented elements.
 */

import { Product, FurnitureProduct } from '../models/index.js';

const normalize = (value) => String(value || '').toLowerCase().replace(/[_-]/g, ' ').replace(/s$/, '').trim();

const CATEGORY_ALIAS_GROUPS = [
  ['sofa', 'sofa set', 'couch'],
  ['area rug', 'rug', 'carpet'],
  ['wall art', 'clock', 'decor', 'wall decor'],
  ['floor lamp', 'pendant light', 'lamp', 'lighting'],
  ['bed frame', 'bed', 'mattress'],
  ['accent chair', 'dining chair', 'chair', 'bar stool'],
  ['coffee table', 'dining table', 'table', 'kitchen island'],
  ['wardrobe', 'storage ottoman', 'bookshelf', 'storage'],
  ['curtain', 'curtains'],
  ['mirror'],
  ['indoor plant', 'plant'],
  ['tv unit', 'tv stand'],
  ['outdoor seating', 'outdoor'],
];

function categoryMatches(itemCategory, productCategory) {
  const a = normalize(itemCategory);
  const b = normalize(productCategory);
  if (!a || !b) return false;
  if (a === b) return true;
  return CATEGORY_ALIAS_GROUPS.some((group) => {
    const normalized = group.map(normalize);
    return normalized.includes(a) && normalized.includes(b);
  });
}

function score(item, product) {
  let points = 0;
  if (categoryMatches(item.category, product.category)) points += 100;
  for (const key of ['color', 'material', 'style']) {
    if (item[key] && product[key] && normalize(item[key]) === normalize(product[key])) points += 15;
  }
  const words = normalize(`${item.description || ''} ${item.itemName || ''}`).split(' ').filter((w) => w.length > 3);
  const haystack = normalize(`${product.name} ${product.description || ''}`);
  points += words.filter((w) => haystack.includes(w)).length * 2;
  if (item.estimatedPriceINR && product.price) {
    const diff = Math.abs(Number(product.price) - Number(item.estimatedPriceINR));
    points += Math.max(0, 10 - (diff / Math.max(Number(item.estimatedPriceINR), 1)) * 10);
  }
  // Prefer shoppable affiliate / merchant products so Shop the Look can open a real link.
  if (product.affiliateUrl || product.productUrl) points += 45;
  if (product.source === 'furniture_product') points += 10;
  return points;
}

function toCandidate(row, source) {
  const data = row.toJSON ? row.toJSON() : row;
  if (source === 'product') {
    return {
      source, id: data.id, name: data.name, description: data.description,
      category: data.category, color: null, material: data.material, style: null,
      price: data.price, imageUrl: data.imageUrl, productUrl: null, affiliateUrl: null,
      merchant: 'Home Interiors World Catalog',
    };
  }
  return {
    source, id: data.id, name: data.name, description: data.description,
    category: data.category, color: data.color, material: data.material, style: data.style,
    price: data.price, imageUrl: data.imageUrl, productUrl: data.productUrl, affiliateUrl: data.affiliateUrl,
    merchant: data.merchant,
  };
}

export class ProductMatchService {
  async loadCandidates() {
    const [products, furnitureProducts] = await Promise.all([
      Product.findAll({ where: { active: true } }),
      FurnitureProduct.findAll({ where: { isActive: true } }),
    ]);
    return [
      ...products.map((p) => toCandidate(p, 'product')),
      ...furnitureProducts.map((p) => toCandidate(p, 'furniture_product')),
    ];
  }

  async buildShoppingList(shoppingList) {
    if (!Array.isArray(shoppingList)) return [];
    const candidates = await this.loadCandidates();

    return shoppingList.slice(0, 6).map((item) => {
      const matching = candidates.filter((c) => categoryMatches(item.category, c.category));
      if (!matching.length) {
        return {
          category: item.category,
          itemName: item.itemName,
          description: item.description || '',
          material: item.material || null,
          price: item.estimatedPriceINR || null,
          imageUrl: null,
          productId: null,
          productUrl: null,
          merchant: null,
          source: 'ai_estimate',
          matched: false,
          similarityLabel: 'Not in catalog yet',
        };
      }

      const ranked = matching.map((product) => ({ product, points: score(item, product) })).sort((a, b) => b.points - a.points);
      // Always prefer a real merchant / affiliate URL when one exists in-category.
      const shoppable = ranked.find((r) => r.product.affiliateUrl || r.product.productUrl);
      const best = shoppable ? shoppable.product : ranked[0].product;
      const bestPoints = ranked.find((r) => r.product === best)?.points ?? ranked[0].points;
      return {
        category: item.category,
        itemName: best.name,
        description: item.description || best.description || '',
        material: best.material || item.material || null,
        price: best.price,
        imageUrl: best.imageUrl,
        productId: best.id,
        productUrl: best.productUrl || null,
        affiliateUrl: best.affiliateUrl || null,
        merchant: best.merchant,
        source: best.source,
        matched: true,
        similarityLabel: bestPoints >= 130 ? 'Best match' : 'Similar product',
      };
    });
  }

  /**
   * Budget estimate split by catalogue-backed vs AI-estimated lines
   * (IMAGE_ENGINE.md §7.4 — never present a single blended figure as if every
   * line were a real, priced product).
   */
  buildCostEstimate(matchedList) {
    const lines = Array.isArray(matchedList) ? matchedList : [];
    const catalogueLines = lines.filter((l) => l.matched && l.price != null);
    const estimatedLines = lines.filter((l) => !l.matched && l.price != null);
    const catalogueSubtotal = catalogueLines.reduce((sum, l) => sum + Number(l.price), 0);
    const aiEstimatedSubtotal = estimatedLines.reduce((sum, l) => sum + Number(l.price), 0);

    return {
      currency: 'INR',
      catalogueSubtotal: Math.round(catalogueSubtotal),
      catalogueItemCount: catalogueLines.length,
      aiEstimatedSubtotal: Math.round(aiEstimatedSubtotal),
      aiEstimatedItemCount: estimatedLines.length,
      estimatedTotal: Math.round(catalogueSubtotal + aiEstimatedSubtotal),
      disclaimer: 'Catalogue items use current listed prices; AI-estimated items have not been matched to a real product and may not reflect actual cost. Delivery, taxes and installation are not included.',
    };
  }
}

export default new ProductMatchService();
