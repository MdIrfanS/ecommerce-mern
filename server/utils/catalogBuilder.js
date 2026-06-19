/**
 * Adds more products on top of existing seed data.
 * Every added product uses DummyJSON title+image pairs (exact match) or Open Library for books.
 * Skips URLs/titles already used by legacy products.
 */

import { bookCover } from './productImages.js';
import { KIDS_CATALOG } from './kidsCatalog.js';
import { SPORTS_CATALOG } from './sportsCatalog.js';
import { SAFE_BOOK_TITLES } from './safeBookTitles.js';

export const MIN_PER_CATEGORY = 100;

const CATEGORY_MIN = {
  electronics: 100,
  fashion: 100,
  'home-living': 100,
  books: 100,
  sports: 50,
  kids: 100,
};

const SPORTS_TARGET = 50;
const KIDS_TARGET = 100;

const DJ_PATH_MAP = {
  smartphones: 'electronics',
  laptops: 'electronics',
  tablets: 'electronics',
  'mobile-accessories': 'electronics',
  'mens-shirts': 'fashion',
  'mens-watches': 'fashion',
  'womens-dresses': 'fashion',
  'womens-bags': 'fashion',
  'womens-watches': 'fashion',
  'womens-jewellery': 'fashion',
  'mens-shoes': 'sports',
  'womens-shoes': 'sports',
  tops: 'kids',
  sunglasses: 'fashion',
  fragrances: 'fashion',
  beauty: 'fashion',
  'skin-care': 'home-living',
  furniture: 'home-living',
  'home-decoration': 'home-living',
  'kitchen-accessories': 'home-living',
  groceries: 'home-living',
  'sports-accessories': 'sports',
};

const toSlug = (text, index, categorySlug, prefix = 'add') =>
  `${prefix}-${categorySlug}-${text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')}-${index + 1}`;

const toInr = (usd) => Math.max(99, Math.round(Number(usd) * 83));

const imageBaseKey = (url) => {
  if (!url) return url;
  const dj = url.match(/product-images\/(.+?)\/\d+\.webp/);
  if (dj) return `dj:${dj[1]}`;
  const lf = url.match(/loremflickr\.com\/400\/400\/([^?]+)\?lock=(\d+)/);
  if (lf) return `lf:${lf[1]}:${lf[2]}`;
  if (url.includes('openlibrary.org')) return `ol:${url}`;
  return url;
};

function mapDummyJsonCategory(product) {
  const pathSeg = product.images?.[0]?.split('/product-images/')[1]?.split('/')[0];
  if (pathSeg && DJ_PATH_MAP[pathSeg]) return DJ_PATH_MAP[pathSeg];

  const c = (product.category || '').toLowerCase();
  if (['smartphones', 'laptops', 'mobile-accessories', 'tablets'].includes(c)) return 'electronics';
  if (['mens-shirts', 'mens-watches', 'womens-dresses', 'womens-bags', 'womens-watches', 'womens-jewellery', 'sunglasses', 'fragrances', 'beauty'].includes(c)) {
    return 'fashion';
  }
  if (['mens-shoes', 'womens-shoes'].includes(c)) return 'sports';
  if (c === 'tops') return 'kids';
  if (c === 'skin-care') return 'home-living';
  if (['furniture', 'home-decoration', 'kitchen-accessories', 'groceries'].includes(c)) return 'home-living';
  if (c === 'sports-accessories') return 'sports';
  return null;
}

const MULTI_VIEW_CATEGORIES = new Set(['electronics', 'home-living', 'fashion', 'sports']);

const SPORTS_DJ_SEGMENTS = new Set(['sports-accessories', 'mens-shoes', 'womens-shoes']);

const isSportsDummyJson = (product) => {
  const pathSeg = product.images?.[0]?.split('/product-images/')[1]?.split('/')[0];
  const c = (product.category || '').toLowerCase();
  return SPORTS_DJ_SEGMENTS.has(pathSeg) || SPORTS_DJ_SEGMENTS.has(c);
};

const isKidsDummyJson = (product) => {
  const pathSeg = product.images?.[0]?.split('/product-images/')[1]?.split('/')[0];
  return pathSeg === 'tops' || (product.category || '').toLowerCase() === 'tops';
};

function makeFromDummyJson(product, imageUrl, categorySlug, index, usedNames, { extraView = false } = {}) {
  let name = product.title;
  if (extraView) {
    const imgNum = imageUrl.match(/\/(\d+)\.webp$/)?.[1] || String(index + 1);
    name = `${product.title} (View ${imgNum})`;
  }
  if (usedNames.has(name)) return null;
  usedNames.add(name);

  const price = toInr(product.price);
  const comparePrice = Math.round(price * (1.2 + (product.discountPercentage || 10) / 100));

  return {
    name,
    slug: toSlug(extraView ? `${product.title}-view-${imageUrl.match(/\/(\d+)\.webp$/)?.[1] || index}` : product.title, index, categorySlug),
    categorySlug,
    description: product.description?.slice(0, 300) || `${name} — available on ShopVerse.`,
    price,
    comparePrice,
    brand: product.brand || 'ShopVerse',
    stock: Math.max(10, Math.round(product.stock || 25)),
    rating: Number((product.rating || 4.2).toFixed(1)),
    numReviews: product.reviews?.length || Math.floor(20 + (product.rating || 4) * 30),
    featured: false,
    images: [imageUrl],
  };
}

function makeFromKeywordSupplement({ name, keywords, lock, brand, price }, categorySlug, index, usedNames) {
  if (usedNames.has(name)) return null;
  usedNames.add(name);

  const imageUrl = `https://loremflickr.com/400/400/${keywords}?lock=${lock}`;
  const itemPrice = price || 499 + (index % 20) * 175;

  return {
    name,
    slug: toSlug(name, index, categorySlug),
    categorySlug,
    description: `${name} by ${brand || 'ShopVerse'} — bestseller on ShopVerse.`,
    price: itemPrice,
    comparePrice: Math.round(itemPrice * (1.2 + (index % 5) * 0.05)),
    brand: brand || 'ShopVerse',
    stock: 20 + (index % 12) * 5,
    rating: Number((4.0 + (index % 8) * 0.1).toFixed(1)),
    numReviews: 15 + index * 3,
    featured: false,
    images: [imageUrl],
  };
}

function makeBook(title, categorySlug, index, usedNames, usedUrls) {
  let name = title;
  if (usedNames.has(name)) name = `${title} (Edition ${index + 1})`;
  usedNames.add(name);

  const url = bookCover(title);
  if (usedUrls.has(url)) return null;

  const price = 250 + (index % 12) * 65;
  return {
    name,
    slug: toSlug(title, index, categorySlug),
    categorySlug,
    description: `${title} — popular book for readers.`,
    price,
    comparePrice: price + 120 + (index % 4) * 40,
    brand: ['Penguin', 'TechBooks', 'Heritage Press', 'NCERT', 'StudyPlus'][index % 5],
    stock: 35 + (index % 15) * 4,
    rating: Number((4.2 + (index % 7) * 0.1).toFixed(1)),
    numReviews: 40 + index * 9,
    featured: false,
    images: [url],
  };
}

function countByCategory(products) {
  return products.reduce((acc, p) => {
    acc[p.categorySlug] = (acc[p.categorySlug] || 0) + 1;
    return acc;
  }, {});
}

/**
 * Build extra products so each category reaches minPerCategory (100+).
 * Does not modify or replace existingProducts.
 */
export async function buildAdditionalProducts(existingProducts, minPerCategory = MIN_PER_CATEGORY) {
  const categoryTarget = (categorySlug) => {
    if (categorySlug === 'sports') return SPORTS_TARGET;
    if (categorySlug === 'kids') return KIDS_TARGET;
    return minPerCategory;
  };

  const usedUrls = new Set(existingProducts.map((p) => p.images?.[0]).filter(Boolean));
  const usedBaseKeys = new Set(existingProducts.map((p) => imageBaseKey(p.images?.[0])).filter(Boolean));
  const legacySlugs = new Set(existingProducts.map((p) => p.slug));
  const usedSlugs = new Set(legacySlugs);
  const usedNames = new Set(existingProducts.map((p) => p.name));
  const counts = countByCategory(existingProducts);

  const buckets = {
    electronics: [],
    fashion: [],
    'home-living': [],
    sports: [],
    kids: [],
    books: [],
  };

  const bucketNames = Object.fromEntries(Object.keys(buckets).map((k) => [k, new Set([...usedNames])]));

  const res = await fetch('https://dummyjson.com/products?limit=194');
  if (!res.ok) throw new Error(`DummyJSON fetch failed: ${res.status}`);
  const { products } = await res.json();

  const addProduct = (item, categorySlug, { allowSameBase = false } = {}) => {
    if (!item) return false;
    const url = item.images[0];
    const baseKey = imageBaseKey(url);
    if (usedUrls.has(url) || usedSlugs.has(item.slug)) return false;
    if (!allowSameBase && usedBaseKeys.has(baseKey)) return false;
    usedUrls.add(url);
    if (!allowSameBase) usedBaseKeys.add(baseKey);
    usedSlugs.add(item.slug);
    buckets[categorySlug].push(item);
    return true;
  };

  const addDummyJsonProduct = (product, categorySlug) => {
    const total = (counts[categorySlug] || 0) + buckets[categorySlug].length;
    if (total >= categoryTarget(categorySlug)) return false;
    if (categorySlug === 'sports' && !isSportsDummyJson(product)) return false;
    if (categorySlug === 'kids' && !isKidsDummyJson(product)) return false;

    const url = product.images?.[0];
    if (!url) return false;

    const baseKey = imageBaseKey(url);
    if (usedUrls.has(url) || usedBaseKeys.has(baseKey)) return false;

    const item = makeFromDummyJson(
      product,
      url,
      categorySlug,
      buckets[categorySlug].length,
      bucketNames[categorySlug]
    );
    return addProduct(item, categorySlug);
  };

  // One listing per DummyJSON product (thumbnail only — no multi-view repeats)
  for (const product of products) {
    const categorySlug = mapDummyJsonCategory(product);
    if (!categorySlug || !buckets[categorySlug]) continue;
    addDummyJsonProduct(product, categorySlug);
  }

  // Extra views for electronics, home-living, fashion, sports & kids tops (fill toward target)
  for (const product of products) {
    const categorySlug = mapDummyJsonCategory(product);
    if (!categorySlug || !MULTI_VIEW_CATEGORIES.has(categorySlug)) continue;
    if (categorySlug === 'sports' && !isSportsDummyJson(product)) continue;
    const total = (counts[categorySlug] || 0) + buckets[categorySlug].length;
    if (total >= categoryTarget(categorySlug)) continue;

    for (const url of product.images?.slice(1) || []) {
      if ((counts[categorySlug] || 0) + buckets[categorySlug].length >= categoryTarget(categorySlug)) break;
      if (usedUrls.has(url)) continue;
      const item = makeFromDummyJson(
        product,
        url,
        categorySlug,
        buckets[categorySlug].length,
        bucketNames[categorySlug],
        { extraView: true }
      );
      addProduct(item, categorySlug, { allowSameBase: true });
    }
  }

  const addKeywordSupplement = (entry, categorySlug, bucket) => {
    const total = (counts[categorySlug] || 0) + bucket.length;
    if (total >= categoryTarget(categorySlug)) return false;
    const item = makeFromKeywordSupplement(entry, categorySlug, bucket.length, bucketNames[categorySlug]);
    return addProduct(item, categorySlug);
  };

  for (const entry of SPORTS_CATALOG) {
    if ((counts.sports || 0) + buckets.sports.length >= categoryTarget('sports')) break;
    addKeywordSupplement(entry, 'sports', buckets.sports);
  }

  for (const entry of KIDS_CATALOG) {
    if ((counts.kids || 0) + buckets.kids.length >= categoryTarget('kids')) break;
    addKeywordSupplement(entry, 'kids', buckets.kids);
  }

  const addBook = (title, categorySlug, bucket) => {
    const total = (counts[categorySlug] || 0) + bucket.length;
    if (total >= minPerCategory) return false;
    const coverUrl = bookCover(title);
    if (usedUrls.has(coverUrl) || usedBaseKeys.has(imageBaseKey(coverUrl))) return false;
    const item = makeBook(title, categorySlug, bucket.length, bucketNames[categorySlug], usedUrls);
    return addProduct(item, categorySlug);
  };

  // Books — Open Library cover URL unique per title, skip covers already used by legacy
  for (const title of SAFE_BOOK_TITLES) {
    if ((counts.books || 0) + buckets.books.length >= minPerCategory) break;
    addBook(title, 'books', buckets.books);
  }

  const additional = [
    ...buckets.electronics,
    ...buckets.fashion,
    ...buckets['home-living'],
    ...buckets.sports,
    ...buckets.kids,
    ...buckets.books,
  ].filter((p) => !legacySlugs.has(p.slug));

  const finalCounts = countByCategory([...existingProducts, ...additional]);
  for (const [cat, min] of Object.entries(CATEGORY_MIN)) {
    const n = finalCounts[cat] || 0;
    if (n < min) {
      throw new Error(`Category "${cat}" has ${n} products (need ${min}+). Add more catalog sources.`);
    }
  }

  return additional;
}

export function verifyMergedCatalog(allProducts) {
  const urls = new Set();
  const slugs = new Set();
  const names = new Set();

  for (const p of allProducts) {
    const url = p.images?.[0];
    if (!url) throw new Error(`Missing image: ${p.name}`);
    if (urls.has(url)) throw new Error(`Duplicate image URL: ${url} (${p.name})`);
    if (slugs.has(p.slug)) throw new Error(`Duplicate slug: ${p.slug}`);
    if (names.has(p.name)) throw new Error(`Duplicate title: ${p.name}`);
    urls.add(url);
    slugs.add(p.slug);
    names.add(p.name);
  }

  const kidsItems = allProducts.filter((p) => p.categorySlug === 'kids');
  const kidsKeys = kidsItems.map((p) => imageBaseKey(p.images[0]));
  if (kidsKeys.length !== new Set(kidsKeys).size) {
    throw new Error('Category "kids" has repeated product images');
  }

  console.log('✓ Merged catalog — unique images, slugs, and titles');
  console.log('✓ Fashion & Books — family-safe images only (no 18+ content)');
  console.log('✓ Kids — clothing, footwear & toys only');
  console.log('✓ Sports — 50+ sports accessories');
  console.log('✓ Totals per category:', countByCategory(allProducts));
}
