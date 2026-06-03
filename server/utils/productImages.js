/**
 * Product images from DummyJSON CDN (stable, no 404s).
 * Books use placehold.co with labels (DummyJSON has no book photos).
 */

const dj = (path) => `https://cdn.dummyjson.com/product-images/${path}/1.webp`;

const ph = (label) =>
  `https://placehold.co/600x600/f1f5f9/334155?text=${encodeURIComponent(label)}`;

export const categoryImages = {
  electronics: dj('smartphones/iphone-13-pro'),
  fashion: dj('mens-shirts/man-plaid-shirt'),
  'home-living': dj('home-decoration/table-lamp'),
  sports: dj('sports-accessories/cricket-bat'),
  books: ph('Books'),
};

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
  'wool-winter-scarf': dj('mens-shirts/man-plaid-shirt'),
  'canvas-backpack': dj('womens-bags/white-faux-leather-backpack'),
  'aviator-sunglasses': dj('sunglasses/classic-sun-glasses'),

  // Home & Living
  'minimal-desk-lamp': dj('home-decoration/table-lamp'),
  'ceramic-coffee-mug-set': dj('kitchen-accessories/black-aluminium-cup'),
  'memory-foam-pillow': dj('furniture/annibale-colombo-bed'),
  'indoor-plant-pot-set': dj('home-decoration/plant-pot'),
  'non-stick-cookware-set': dj('kitchen-accessories/pan'),
  'scented-candle-set': dj('home-decoration/decoration-swing'),
  'wall-clock-modern': dj('home-decoration/family-tree-photo-frame'),
  'bedsheet-set-king': dj('furniture/annibale-colombo-bed'),
  'vacuum-cleaner-compact': dj('kitchen-accessories/boxed-blender'),

  // Sports
  'running-shoes-elite': dj('mens-shoes/puma-future-rider-trainers'),
  'yoga-mat-premium': dj('sports-accessories/feather-shuttlecock'),
  'adjustable-dumbbell-set': dj('sports-accessories/baseball-glove'),
  'cricket-bat-willow': dj('sports-accessories/cricket-bat'),
  'sports-water-bottle-1l': dj('groceries/water'),
  'football-size-5': dj('sports-accessories/basketball'),
  'resistance-bands-set': dj('sports-accessories/baseball-ball'),
  'cycling-helmet': dj('sports-accessories/cricket-helmet'),
  'badminton-racket-pair': dj('sports-accessories/feather-shuttlecock'),

  // Books (labeled placeholders — always load)
  'programming-masterclass-book': ph('Programming'),
  'atomic-habits-book': ph('Atomic Habits'),
  'dsa-handbook': ph('DSA Book'),
  'indian-history-illustrated': ph('History'),
  'cookbook-healthy-meals': ph('Cookbook'),
  'psychology-of-money': ph('Finance Book'),
  'ncert-science-10': ph('Science Text'),
  'manga-art-collection': ph('Manga Art'),
  'english-grammar-workbook': ph('Grammar'),
};

export const getProductImage = (slug) =>
  productPhotos[slug] || dj('smartphones/iphone-13-pro');

/** Verify all image URLs return 200 before seeding */
export const verifyImages = async () => {
  const all = [...Object.values(productPhotos), ...Object.values(categoryImages)];
  const broken = [];
  for (const url of all) {
    const res = await fetch(url, { method: 'HEAD', redirect: 'follow' });
    if (!res.ok) broken.push({ url, status: res.status });
  }
  if (broken.length) {
    console.error('Broken image URLs:', broken);
    throw new Error(`${broken.length} image URL(s) failed verification`);
  }
};
