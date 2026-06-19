/**
 * Every product & category has a UNIQUE image URL (no repeats).
 * DummyJSON CDN for most products; Open Library covers for books (real unique covers).
 */

const dj = (path) => `https://cdn.dummyjson.com/product-images/${path}/1.webp`;

const us = (photoId, size = 600) =>
  `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=${size}&h=${size}&q=80`;

/** Real book cover per title — unique URL each */
const bookCover = (title) =>
  `https://covers.openlibrary.org/b/title/${encodeURIComponent(title)}-L.jpg`;

export const categoryImages = {
  electronics: dj('smartphones/iphone-13-pro'),
  fashion: dj('mens-shirts/man-plaid-shirt'),
  'home-living': dj('furniture/annibale-colombo-sofa'),
  sports: dj('sports-accessories/volleyball'),
  books: us('photo-1495446815901-a7297e633e8d', 400),
  kids: us('photo-1503454537195-1dcabb73ffb9'),
};

export { bookCover };

export const productPhotos = {
  // Electronics
  'wireless-bluetooth-headphones': dj('mobile-accessories/apple-airpods-max-silver'),
  'smart-watch-pro': dj('mobile-accessories/apple-watch-series-4-gold'),
  'portable-bluetooth-speaker': dj('mobile-accessories/apple-homepod-mini-cosmic-grey'),
  '4k-smart-tv-43': dj('tablets/samsung-galaxy-tab-s8-plus-grey'),
  'wireless-gaming-mouse': dj('laptops/apple-macbook-pro-14-inch-space-grey'),
  'usbc-laptop-charger-65w': dj('mobile-accessories/apple-airpower-wireless-charger'),
  'mechanical-keyboard-rgb': dj('laptops/asus-zenbook-pro-dual-screen-laptop'),
  'wireless-earbuds-pro': dj('mobile-accessories/apple-airpods'),
  'tablet-10-wifi': dj('tablets/ipad-mini-2021-starlight'),
  'dslr-camera-kit': dj('mobile-accessories/monopod'),
  'power-bank-20000': dj('mobile-accessories/apple-magsafe-battery-pack'),

  // Fashion
  'classic-leather-jacket': dj('womens-dresses/corset-leather-with-skirt'),
  'organic-cotton-tshirt': dj('mens-shirts/gigabyte-aorus-men-tshirt'),
  'slim-fit-denim-jeans': dj('mens-shirts/blue-&-black-check-shirt'),
  'floral-summer-dress': dj('tops/girl-summer-dress'),
  'unisex-sneakers-white': dj('mens-shoes/sports-sneakers-off-white-red'),
  'formal-blazer-navy': dj('womens-dresses/marni-red-&-black-suit'),
  'wool-winter-scarf': dj('mens-shirts/man-short-sleeve-shirt'),
  'canvas-backpack': dj('womens-bags/white-faux-leather-backpack'),
  'aviator-sunglasses': dj('sunglasses/classic-sun-glasses'),

  // Home & Living
  'minimal-desk-lamp': dj('home-decoration/table-lamp'),
  'ceramic-coffee-mug-set': dj('kitchen-accessories/black-aluminium-cup'),
  'memory-foam-pillow': dj('furniture/bedside-table-african-cherry'),
  'indoor-plant-pot-set': dj('home-decoration/plant-pot'),
  'non-stick-cookware-set': dj('kitchen-accessories/pan'),
  'scented-candle-set': dj('home-decoration/decoration-swing'),
  'wall-clock-modern': dj('home-decoration/family-tree-photo-frame'),
  'bedsheet-set-king': dj('furniture/annibale-colombo-bed'),
  'vacuum-cleaner-compact': dj('kitchen-accessories/boxed-blender'),

  // Sports
  'running-shoes-elite': dj('mens-shoes/puma-future-rider-trainers'),
  'yoga-mat-premium': dj('sports-accessories/tennis-racket'),
  'adjustable-dumbbell-set': dj('sports-accessories/baseball-glove'),
  'cricket-bat-willow': dj('sports-accessories/cricket-bat'),
  'sports-water-bottle-1l': dj('groceries/water'),
  'football-size-5': dj('sports-accessories/football'),
  'resistance-bands-set': dj('sports-accessories/baseball-ball'),
  'cycling-helmet': dj('sports-accessories/cricket-helmet'),
  'badminton-racket-pair': dj('sports-accessories/feather-shuttlecock'),

  // Books — unique real cover per title (Open Library)
  'programming-masterclass-book': bookCover('JavaScript Programming'),
  'atomic-habits-book': bookCover('Atomic Habits'),
  'dsa-handbook': bookCover('Introduction to Algorithms'),
  'indian-history-illustrated': bookCover('History of India'),
  'cookbook-healthy-meals': bookCover('Healthy Cooking'),
  'psychology-of-money': bookCover('The Psychology of Money'),
  'ncert-science-10': bookCover('NCERT Science'),
  'manga-art-collection': bookCover('One Piece'),
  'english-grammar-workbook': bookCover('English Grammar'),
};

export const getProductImage = (slug) => productPhotos[slug] || categoryImages.books;

export const assertAllImagesUnique = () => {
  const entries = [
    ...Object.entries(categoryImages).map(([k, v]) => ({ key: `cat:${k}`, url: v })),
    ...Object.entries(productPhotos).map(([k, v]) => ({ key: k, url: v })),
  ];
  const seen = new Map();
  const duplicates = [];

  for (const { key, url } of entries) {
    if (seen.has(url)) {
      duplicates.push({ url, a: seen.get(url), b: key });
    } else {
      seen.set(url, key);
    }
  }

  if (duplicates.length) {
    console.error('Duplicate image URLs detected:', duplicates);
    throw new Error(`${duplicates.length} duplicate image(s) — each product must be unique`);
  }
};

export const verifyImages = async () => {
  assertAllImagesUnique();
  console.log('✓ All product images have unique URLs');
};
