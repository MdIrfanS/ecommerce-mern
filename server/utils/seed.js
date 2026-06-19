import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { categoryImages, getProductImage, verifyImages } from './productImages.js';
import { buildAdditionalProducts, verifyMergedCatalog, MIN_PER_CATEGORY } from './catalogBuilder.js';

dotenv.config();

const img = (slug) => getProductImage(slug);

const categories = [
  { name: 'Electronics', slug: 'electronics', image: categoryImages.electronics },
  { name: 'Fashion', slug: 'fashion', image: categoryImages.fashion },
  { name: 'Home & Living', slug: 'home-living', image: categoryImages['home-living'] },
  { name: 'Sports', slug: 'sports', image: categoryImages.sports },
  { name: 'Kids', slug: 'kids', image: categoryImages.kids },
  { name: 'Books', slug: 'books', image: categoryImages.books },
];

const products = [
  // Electronics
  { name: 'Wireless Bluetooth Headphones', slug: 'wireless-bluetooth-headphones', categorySlug: 'electronics', description: 'Premium noise-cancelling wireless headphones with 30-hour battery life.', price: 2999, comparePrice: 4999, brand: 'SoundMax', images: [img('wireless-bluetooth-headphones')], stock: 50, rating: 4.5, numReviews: 128, featured: true },
  { name: 'Smart Watch Pro', slug: 'smart-watch-pro', categorySlug: 'electronics', description: 'Fitness tracking, heart rate monitor, GPS, and 7-day battery.', price: 8999, comparePrice: 12999, brand: 'TechWear', images: [img('smart-watch-pro')], stock: 30, rating: 4.7, numReviews: 89, featured: true },
  { name: 'Portable Bluetooth Speaker', slug: 'portable-bluetooth-speaker', categorySlug: 'electronics', description: 'Waterproof speaker with 360° sound and 12-hour playtime.', price: 2499, comparePrice: 3999, brand: 'SoundMax', images: [img('portable-bluetooth-speaker')], stock: 45, rating: 4.4, numReviews: 167, featured: true },
  { name: '4K Ultra HD Smart TV 43"', slug: '4k-smart-tv-43', categorySlug: 'electronics', description: 'Crystal-clear 4K display with built-in streaming apps and HDR support.', price: 32999, comparePrice: 42999, brand: 'ViewPro', images: [img('4k-smart-tv-43')], stock: 15, rating: 4.6, numReviews: 94, featured: true },
  { name: 'Wireless Gaming Mouse', slug: 'wireless-gaming-mouse', categorySlug: 'electronics', description: 'Ergonomic design with RGB lighting and 25K DPI sensor.', price: 3499, comparePrice: 4999, brand: 'GameCore', images: [img('wireless-gaming-mouse')], stock: 70, rating: 4.3, numReviews: 211, featured: false },
  { name: 'USB-C Laptop Charger 65W', slug: 'usbc-laptop-charger-65w', categorySlug: 'electronics', description: 'Fast charging for laptops, tablets, and phones.', price: 1999, comparePrice: 2799, brand: 'PowerLink', images: [img('usbc-laptop-charger-65w')], stock: 120, rating: 4.2, numReviews: 56, featured: false },
  { name: 'Mechanical Keyboard RGB', slug: 'mechanical-keyboard-rgb', categorySlug: 'electronics', description: 'Hot-swappable switches with per-key RGB backlighting.', price: 5499, comparePrice: 7999, brand: 'GameCore', images: [img('mechanical-keyboard-rgb')], stock: 35, rating: 4.6, numReviews: 178, featured: true },
  { name: 'Wireless Earbuds Pro', slug: 'wireless-earbuds-pro', categorySlug: 'electronics', description: 'Active noise cancellation with wireless charging case.', price: 3999, comparePrice: 5999, brand: 'SoundMax', images: [img('wireless-earbuds-pro')], stock: 88, rating: 4.5, numReviews: 245, featured: true },
  { name: 'Tablet 10" WiFi 128GB', slug: 'tablet-10-wifi', categorySlug: 'electronics', description: 'Vivid display, dual speakers, all-day battery for study and entertainment.', price: 14999, comparePrice: 18999, brand: 'TabOne', images: [img('tablet-10-wifi')], stock: 22, rating: 4.4, numReviews: 67, featured: false },
  { name: 'DSLR Camera Kit', slug: 'dslr-camera-kit', categorySlug: 'electronics', description: '24MP sensor with 18-55mm lens kit for beginners and enthusiasts.', price: 45999, comparePrice: 52999, brand: 'LensPro', images: [img('dslr-camera-kit')], stock: 10, rating: 4.8, numReviews: 42, featured: true },
  { name: 'Power Bank 20000mAh', slug: 'power-bank-20000', categorySlug: 'electronics', description: 'Dual USB fast charge, LED indicator, flight-safe capacity.', price: 1499, comparePrice: 2299, brand: 'PowerLink', images: [img('power-bank-20000')], stock: 200, rating: 4.3, numReviews: 312, featured: false },

  // Fashion
  { name: 'Classic Leather Jacket', slug: 'classic-leather-jacket', categorySlug: 'fashion', description: 'Genuine leather jacket with premium stitching.', price: 5999, comparePrice: 8999, brand: 'UrbanStyle', images: [img('classic-leather-jacket')], stock: 25, rating: 4.3, numReviews: 56, featured: true },
  { name: 'Organic Cotton T-Shirt', slug: 'organic-cotton-tshirt', categorySlug: 'fashion', description: 'Soft sustainable organic cotton, multiple colors.', price: 799, comparePrice: 1299, brand: 'EcoWear', images: [img('organic-cotton-tshirt')], stock: 80, rating: 4.1, numReviews: 78, featured: false },
  { name: 'Slim Fit Denim Jeans', slug: 'slim-fit-denim-jeans', categorySlug: 'fashion', description: 'Stretch denim with modern slim fit and classic wash.', price: 2199, comparePrice: 3299, brand: 'UrbanStyle', images: [img('slim-fit-denim-jeans')], stock: 55, rating: 4.4, numReviews: 142, featured: false },
  { name: 'Floral Summer Dress', slug: 'floral-summer-dress', categorySlug: 'fashion', description: 'Lightweight breathable fabric for casual outings.', price: 1899, comparePrice: 2799, brand: 'BloomWear', images: [img('floral-summer-dress')], stock: 40, rating: 4.5, numReviews: 67, featured: true },
  { name: 'Unisex Sneakers White', slug: 'unisex-sneakers-white', categorySlug: 'fashion', description: 'Minimalist white sneakers with cushioned sole.', price: 3299, comparePrice: 4499, brand: 'StepUp', images: [img('unisex-sneakers-white')], stock: 65, rating: 4.6, numReviews: 198, featured: true },
  { name: 'Formal Blazer Navy', slug: 'formal-blazer-navy', categorySlug: 'fashion', description: 'Tailored fit blazer for office and events.', price: 4499, comparePrice: 6499, brand: 'UrbanStyle', images: [img('formal-blazer-navy')], stock: 30, rating: 4.4, numReviews: 45, featured: false },
  { name: 'Wool Winter Scarf', slug: 'wool-winter-scarf', categorySlug: 'fashion', description: 'Soft merino wool scarf in classic plaid pattern.', price: 1299, comparePrice: 1999, brand: 'CozyKnit', images: [img('wool-winter-scarf')], stock: 95, rating: 4.2, numReviews: 38, featured: false },
  { name: 'Canvas Backpack', slug: 'canvas-backpack', categorySlug: 'fashion', description: 'Water-resistant canvas with laptop compartment.', price: 2499, comparePrice: 3499, brand: 'TrailPack', images: [img('canvas-backpack')], stock: 48, rating: 4.5, numReviews: 91, featured: true },
  { name: 'Aviator Sunglasses', slug: 'aviator-sunglasses', categorySlug: 'fashion', description: 'UV400 polarized lenses with metal frame.', price: 1799, comparePrice: 2799, brand: 'SunStyle', images: [img('aviator-sunglasses')], stock: 72, rating: 4.3, numReviews: 124, featured: false },

  // Home & Living
  { name: 'Minimal Desk Lamp', slug: 'minimal-desk-lamp', categorySlug: 'home-living', description: 'LED desk lamp with adjustable brightness and color temperature.', price: 1999, comparePrice: 2999, brand: 'HomeGlow', images: [img('minimal-desk-lamp')], stock: 40, rating: 4.2, numReviews: 34, featured: false },
  { name: 'Ceramic Coffee Mug Set', slug: 'ceramic-coffee-mug-set', categorySlug: 'home-living', description: 'Set of 4 handcrafted ceramic mugs, dishwasher safe.', price: 1299, comparePrice: 1899, brand: 'HomeGlow', images: [img('ceramic-coffee-mug-set')], stock: 90, rating: 4.0, numReviews: 23, featured: false },
  { name: 'Memory Foam Pillow', slug: 'memory-foam-pillow', categorySlug: 'home-living', description: 'Orthopedic support pillow for better sleep posture.', price: 1499, comparePrice: 2299, brand: 'RestWell', images: [img('memory-foam-pillow')], stock: 75, rating: 4.5, numReviews: 88, featured: false },
  { name: 'Indoor Plant Pot Set', slug: 'indoor-plant-pot-set', categorySlug: 'home-living', description: 'Set of 3 modern planters with drainage trays.', price: 999, comparePrice: 1599, brand: 'GreenSpace', images: [img('indoor-plant-pot-set')], stock: 50, rating: 4.3, numReviews: 41, featured: false },
  { name: 'Non-Stick Cookware Set', slug: 'non-stick-cookware-set', categorySlug: 'home-living', description: '5-piece cookware set with granite coating.', price: 4499, comparePrice: 6999, brand: 'ChefLine', images: [img('non-stick-cookware-set')], stock: 28, rating: 4.7, numReviews: 156, featured: true },
  { name: 'Scented Candle Gift Set', slug: 'scented-candle-set', categorySlug: 'home-living', description: 'Set of 6 soy wax candles in relaxing fragrances.', price: 1599, comparePrice: 2499, brand: 'AromaHome', images: [img('scented-candle-set')], stock: 60, rating: 4.4, numReviews: 52, featured: false },
  { name: 'Wall Clock Modern', slug: 'wall-clock-modern', categorySlug: 'home-living', description: 'Silent quartz movement with minimalist design.', price: 899, comparePrice: 1399, brand: 'HomeGlow', images: [img('wall-clock-modern')], stock: 85, rating: 4.1, numReviews: 29, featured: false },
  { name: 'Bedsheet Set King Size', slug: 'bedsheet-set-king', categorySlug: 'home-living', description: '400 thread count cotton bedsheet with 2 pillow covers.', price: 2799, comparePrice: 3999, brand: 'RestWell', images: [img('bedsheet-set-king')], stock: 42, rating: 4.6, numReviews: 73, featured: true },
  { name: 'Vacuum Cleaner Compact', slug: 'vacuum-cleaner-compact', categorySlug: 'home-living', description: 'Bagless cyclonic vacuum for home and car.', price: 6999, comparePrice: 9999, brand: 'CleanPro', images: [img('vacuum-cleaner-compact')], stock: 18, rating: 4.5, numReviews: 64, featured: true },

  // Sports
  { name: 'Running Shoes Elite', slug: 'running-shoes-elite', categorySlug: 'sports', description: 'Lightweight running shoes with responsive cushioning.', price: 4499, comparePrice: 6499, brand: 'RunFast', images: [img('running-shoes-elite')], stock: 60, rating: 4.6, numReviews: 203, featured: true },
  { name: 'Yoga Mat Premium', slug: 'yoga-mat-premium', categorySlug: 'sports', description: 'Non-slip 6mm thick mat with carrying strap.', price: 1299, comparePrice: 1999, brand: 'FlexFit', images: [img('yoga-mat-premium')], stock: 100, rating: 4.4, numReviews: 72, featured: false },
  { name: 'Adjustable Dumbbell Set', slug: 'adjustable-dumbbell-set', categorySlug: 'sports', description: 'Pair of 20kg adjustable dumbbells for home workouts.', price: 5999, comparePrice: 8499, brand: 'IronGym', images: [img('adjustable-dumbbell-set')], stock: 20, rating: 4.8, numReviews: 45, featured: true },
  { name: 'Cricket Bat English Willow', slug: 'cricket-bat-willow', categorySlug: 'sports', description: 'Grade 1 English willow bat with padded cover.', price: 7499, comparePrice: 9999, brand: 'PlayPro', images: [img('cricket-bat-willow')], stock: 18, rating: 4.5, numReviews: 31, featured: false },
  { name: 'Sports Water Bottle 1L', slug: 'sports-water-bottle-1l', categorySlug: 'sports', description: 'BPA-free insulated bottle, keeps cold 24 hours.', price: 699, comparePrice: 999, brand: 'HydroGo', images: [img('sports-water-bottle-1l')], stock: 150, rating: 4.2, numReviews: 289, featured: false },
  { name: 'Football Size 5', slug: 'football-size-5', categorySlug: 'sports', description: 'FIFA-approved match ball with durable outer shell.', price: 1499, comparePrice: 2199, brand: 'PlayPro', images: [img('football-size-5')], stock: 55, rating: 4.4, numReviews: 87, featured: false },
  { name: 'Resistance Bands Set', slug: 'resistance-bands-set', categorySlug: 'sports', description: '5 levels of resistance bands with door anchor.', price: 999, comparePrice: 1599, brand: 'FlexFit', images: [img('resistance-bands-set')], stock: 110, rating: 4.3, numReviews: 156, featured: false },
  { name: 'Cycling Helmet', slug: 'cycling-helmet', categorySlug: 'sports', description: 'Lightweight ventilated helmet with adjustable fit.', price: 2499, comparePrice: 3499, brand: 'RideSafe', images: [img('cycling-helmet')], stock: 38, rating: 4.6, numReviews: 49, featured: true },
  { name: 'Badminton Racket Pair', slug: 'badminton-racket-pair', categorySlug: 'sports', description: 'Graphite rackets with cover and shuttlecocks included.', price: 2999, comparePrice: 4299, brand: 'PlayPro', images: [img('badminton-racket-pair')], stock: 44, rating: 4.5, numReviews: 62, featured: false },

  // Books
  { name: 'Programming Masterclass Book', slug: 'programming-masterclass-book', categorySlug: 'books', description: 'Guide to modern web development with React, Node.js, and MongoDB.', price: 899, comparePrice: 1299, brand: 'TechBooks', images: [img('programming-masterclass-book')], stock: 100, rating: 4.8, numReviews: 412, featured: false },
  { name: 'Atomic Habits', slug: 'atomic-habits-book', categorySlug: 'books', description: 'Bestseller on building good habits and breaking bad ones.', price: 499, comparePrice: 699, brand: 'Penguin', images: [img('atomic-habits-book')], stock: 200, rating: 4.9, numReviews: 1205, featured: true },
  { name: 'Data Structures & Algorithms', slug: 'dsa-handbook', categorySlug: 'books', description: 'Complete reference for coding interviews and CS fundamentals.', price: 749, comparePrice: 1099, brand: 'TechBooks', images: [img('dsa-handbook')], stock: 85, rating: 4.7, numReviews: 334, featured: false },
  { name: 'Indian History Illustrated', slug: 'indian-history-illustrated', categorySlug: 'books', description: 'Richly illustrated journey through Indian history.', price: 599, comparePrice: 899, brand: 'Heritage Press', images: [img('indian-history-illustrated')], stock: 60, rating: 4.4, numReviews: 89, featured: false },
  { name: 'Cookbook: Healthy Meals', slug: 'cookbook-healthy-meals', categorySlug: 'books', description: '100+ easy recipes for nutritious everyday cooking.', price: 649, comparePrice: 949, brand: 'FlavorHouse', images: [img('cookbook-healthy-meals')], stock: 70, rating: 4.3, numReviews: 52, featured: false },
  { name: 'The Psychology of Money', slug: 'psychology-of-money', categorySlug: 'books', description: 'Timeless lessons on wealth, greed, and happiness.', price: 399, comparePrice: 599, brand: 'Penguin', images: [img('psychology-of-money')], stock: 180, rating: 4.8, numReviews: 890, featured: true },
  { name: 'NCERT Science Class 10', slug: 'ncert-science-10', categorySlug: 'books', description: 'Official NCERT textbook for Class 10 Science.', price: 250, comparePrice: 350, brand: 'NCERT', images: [img('ncert-science-10')], stock: 300, rating: 4.6, numReviews: 445, featured: false },
  { name: 'Manga Art Collection', slug: 'manga-art-collection', categorySlug: 'books', description: 'Stunning artwork from top manga artists worldwide.', price: 1299, comparePrice: 1799, brand: 'ArtPress', images: [img('manga-art-collection')], stock: 35, rating: 4.7, numReviews: 78, featured: true },
  { name: 'English Grammar Workbook', slug: 'english-grammar-workbook', categorySlug: 'books', description: 'Practice exercises for competitive exams and school.', price: 349, comparePrice: 499, brand: 'StudyPlus', images: [img('english-grammar-workbook')], stock: 150, rating: 4.2, numReviews: 201, featured: false },
];

const seed = async () => {
  try {
    await verifyImages();

    console.log('📦 Keeping existing products, adding more (title = image match)...\n');
    const additional = await buildAdditionalProducts(products, MIN_PER_CATEGORY);
    const allProducts = [...products, ...additional];
    verifyMergedCatalog(allProducts);

    await connectDB();

    await User.deleteMany();
    await Category.deleteMany();
    await Product.deleteMany();

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@shopverse.com',
      password: 'admin123',
      role: 'admin',
    });

    await User.create({
      name: 'Demo User',
      email: 'user@shopverse.com',
      password: 'user123',
      role: 'user',
    });

    const createdCategories = await Category.insertMany(categories);
    const categoryMap = Object.fromEntries(createdCategories.map((c) => [c.slug, c._id]));

    const productsToInsert = allProducts.map((p) => {
      const { categorySlug, ...rest } = p;
      return {
        ...rest,
        category: categoryMap[categorySlug],
        createdBy: admin._id,
      };
    });

    await Product.insertMany(productsToInsert);

    const perCat = allProducts.reduce((acc, p) => {
      acc[p.categorySlug] = (acc[p.categorySlug] || 0) + 1;
      return acc;
    }, {});

    console.log('✅ Database seeded!');
    console.log(`   ${createdCategories.length} categories`);
    console.log(`   ${productsToInsert.length} products (${products.length} original + ${additional.length} added)`);
    Object.entries(perCat).forEach(([cat, n]) => console.log(`   • ${cat}: ${n}`));
    console.log('');
    console.log('Login credentials:');
    console.log('   Admin → admin@shopverse.com / admin123');
    console.log('   User  → user@shopverse.com / user123');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error.message);
    process.exit(1);
  }
};

seed();
