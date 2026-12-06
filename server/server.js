require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');
const sanitize = require('./middleware/sanitize');
const { notFound, errorHandler } = require('./middleware/error');

for (const key of ['MONGO_URI', 'JWT_SECRET']) {
  if (!process.env[key]) {
    console.error(`Missing ${key} in your .env file. Copy .env.example to .env and fill it in.`);
    process.exit(1);
  }
}

const app = express();

app.use(helmet());
// CLIENT_URL can hold several comma-separated origins (local + deployed frontend)
const origins = (process.env.CLIENT_URL || 'https://kiosk-ecommerce.onrender.com').split(',').map((s) => s.trim().replace(/\/$/, ''));
app.use(cors({ origin: origins }));
app.use(express.json({ limit: '1mb' }));
app.use(sanitize);

app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/cart', require('./routes/cartRoutes'));
app.use('/api/wishlist', require('./routes/wishlistRoutes'));
app.use('/api/addresses', require('./routes/addressRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
connectDB()
    .then(() => app.listen(PORT, () => {
    const url = process.env.RENDER_EXTERNAL_URL || 'https://kiosk-ecommerce.onrender.com';
    console.log(`Kiosk API running on ${url} (port ${PORT})`);
  }))
  .catch((err) => {
    console.error('Could not connect to MongoDB:', err.message);
    process.exit(1);
});