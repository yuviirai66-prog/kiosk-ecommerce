// Run with:  npm run seed
// WARNING: wipes users, products, categories, carts, wishlists, orders and reviews, then inserts demo data.
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');
const Order = require('../models/Order');
const Review = require('../models/Review');
const Address = require('../models/Address');
const { slugify } = require('./helpers');
const PRODUCT_IMAGES = require('./productImages');

const CATEGORIES = ['Home & Kitchen', 'Stationery', 'Bags & Carry', 'Wellness', 'Tech Accessories', 'Gifts'];

// [name, category, price, mrp, stock, description, variants]
const PRODUCTS = [
  ['Hand-glazed Ceramic Mug', 'Home & Kitchen', 449, 599, 40, 'A chunky 350 ml stoneware mug with a speckled glaze. Dishwasher and microwave safe, and every one is slightly different.', []],
  ['Cast Iron Skillet 10"', 'Home & Kitchen', 1899, 2399, 14, 'Pre-seasoned cast iron skillet that goes from stovetop to oven. Gets better with every meal you cook in it.', []],
  ['Bamboo Cutting Board', 'Home & Kitchen', 799, 999, 25, 'Sturdy bamboo board with a juice groove and a built-in handle. Gentle on knives and easy to clean.', [{ name: 'Size', options: ['Small', 'Large'] }]],
  ['Linen Kitchen Towels (Set of 3)', 'Home & Kitchen', 599, 749, 3, 'Soft, quick-drying washed linen towels. They absorb well and look good hanging on the oven door.', []],
  ['Glass Storage Jars (Set of 4)', 'Home & Kitchen', 999, 1299, 18, 'Airtight glass jars with bamboo lids for pantry staples. Stackable and clearly labelled by shape.', []],
  ['Dotted Hardcover Notebook', 'Stationery', 349, 449, 60, 'A5 notebook with 192 thick dotted pages that take fountain pens without bleeding. Lies flat when open.', [{ name: 'Colour', options: ['Mustard', 'Forest', 'Tomato'] }]],
  ['Brass Fountain Pen', 'Stationery', 1299, 1599, 12, 'Weighty brass pen with a smooth medium nib. Comes with a converter and two ink cartridges.', []],
  ['Washi Tape Set (10 rolls)', 'Stationery', 299, 399, 80, 'Ten rolls of cheerful, easy-tear washi tape for journals, gifts and planners.', []],
  ['Desk Planner Pad', 'Stationery', 249, 0, 45, 'Tear-off weekly planner with 52 sheets. Big boxes for to-dos and a section for notes.', []],
  ['Pencil Roll Case', 'Stationery', 549, 699, 0, 'Waxed canvas roll that holds up to 12 pencils or brushes. Currently sold out, check back soon.', []],
  ['Waxed Canvas Tote', 'Bags & Carry', 1499, 1899, 22, 'Roomy tote in water-resistant waxed canvas with an inner zip pocket and leather handles.', [{ name: 'Colour', options: ['Olive', 'Sand', 'Black'] }]],
  ['Everyday Sling Bag', 'Bags & Carry', 1199, 1499, 4, 'Compact sling for phone, wallet and keys. Adjustable strap and a hidden back pocket.', []],
  ['Foldable Shopping Bag', 'Bags & Carry', 199, 0, 120, 'Folds into its own pouch and holds up to 15 kg. Keeps in a pocket until you need it.', []],
  ['Laptop Sleeve 14"', 'Bags & Carry', 899, 1199, 30, 'Padded felt sleeve with a soft lining and a magnetic flap. Fits most 14 inch laptops.', []],
  ['Cold-pressed Candle (Cedar)', 'Wellness', 649, 799, 35, 'Hand-poured soy wax candle with a woody cedar scent. Around 40 hours of burn time.', []],
  ['Yoga Mat 6mm', 'Wellness', 1399, 1799, 16, 'Non-slip natural rubber mat with good cushioning. Rolls up tight and comes with a carry strap.', []],
  ['Herbal Tea Sampler', 'Wellness', 499, 0, 50, 'Six calming blends in biodegradable pyramid bags: chamomile, tulsi, mint and more.', []],
  ['Bath Salts Jar', 'Wellness', 399, 499, 5, 'Mineral-rich bath salts with lavender oil in a reusable glass jar.', []],
  ['Wireless Charging Pad', 'Tech Accessories', 1099, 1499, 28, 'Slim 15W pad with a soft-touch top. Works through most phone cases.', []],
  ['Braided USB-C Cable 2m', 'Tech Accessories', 399, 549, 90, 'Tangle-free braided cable that supports fast charging and data transfer.', [{ name: 'Colour', options: ['Black', 'Mustard'] }]],
  ['Wooden Phone Stand', 'Tech Accessories', 449, 0, 38, 'Solid wood stand that holds phones and small tablets at a comfy viewing angle.', []],
  ['Noise-light Earbuds Case', 'Tech Accessories', 299, 399, 55, 'Silicone case with a carabiner clip. Protects your earbuds from scratches and drops.', []],
  ['Gift Box: Cosy Evening', 'Gifts', 1799, 2299, 10, 'A ready-to-give box with a candle, herbal tea sampler and a ceramic mug. Wrapped and ready.', []],
  ['Plantable Seed Cards (Set of 6)', 'Gifts', 349, 0, 70, 'Greeting cards embedded with wildflower seeds. Plant them after reading!', []],
];

async function run() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI missing in .env');
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected. Clearing old data...');
  await Promise.all([User, Category, Product, Cart, Wishlist, Order, Review, Address].map((m) => m.deleteMany({})));

  const [admin, customer] = await User.create([
    { name: 'Kiosk Admin', email: 'admin@kiosk.test', passwordHash: await bcrypt.hash('Admin@123', 12), role: 'admin' },
    { name: 'Demo Customer', email: 'customer@kiosk.test', passwordHash: await bcrypt.hash('Customer@123', 12), role: 'customer', phone: '9876543210' },
  ]);

  const cats = await Category.create(CATEGORIES.map((name) => ({ name, slug: slugify(name) })));
  const byName = Object.fromEntries(cats.map((c) => [c.name, c._id]));

  const products = await Product.create(
    PRODUCTS.map(([name, cat, price, mrp, stock, description, variants]) => ({
      name, description, price, mrp: mrp || undefined, stock, variants, category: byName[cat], status: 'active',
      // illustrations live in client/public/products and are served by the frontend
      images: (PRODUCT_IMAGES[name] && PRODUCT_IMAGES[name].length)
        ? PRODUCT_IMAGES[name]
        : [`/products/${slugify(name)}.svg`, `/products/${slugify(name)}-2.svg`],
      soldCount: Math.floor(Math.random() * 40),
    }))
  );

  // a few reviews so ratings show up
  const sample = [
    [0, 5, 'Lovely mug, feels handmade and holds heat well.'],
    [1, 4, 'Heavy and well seasoned. Great for searing.'],
    [10, 5, 'Sturdy tote, the waxed finish is excellent in the rain.'],
    [14, 4, 'Smells wonderful without being overpowering.'],
    [22, 5, 'Bought it as a gift and it was a hit.'],
  ];
  for (const [i, rating, comment] of sample) {
    await Review.create({ user: customer._id, product: products[i]._id, rating, comment });
    await Product.findByIdAndUpdate(products[i]._id, { ratingAvg: rating, ratingCount: 1 });
  }

  await Address.create({ user: customer._id, fullName: 'Demo Customer', phone: '9876543210', line1: '12 Garden Road, Sector 5', city: 'Ambala', state: 'Haryana', pincode: '134003' });

  console.log('\nSeed complete');
  console.log(`  ${cats.length} categories, ${products.length} products`);
  console.log('  Admin:    admin@kiosk.test    / Admin@123');
  console.log('  Customer: customer@kiosk.test / Customer@123');
  console.log('  Product images: /products/<name>.svg (served by the client). Admin can replace them with photo URLs.\n');
  await mongoose.disconnect();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
