const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema(
  { name: { type: String, required: true, trim: true }, options: [{ type: String, trim: true }] },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 3, maxlength: 120 },
    description: { type: String, required: true, trim: true, minlength: 10, maxlength: 4000 },
    price: { type: Number, required: true, min: 1 },
    mrp: { type: Number, min: 0 },
    images: [{ type: String, trim: true }],
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
    variants: [variantSchema],
    status: { type: String, enum: ['active', 'draft'], default: 'active', index: true },
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    soldCount: { type: Number, default: 0 }, // used for the "popular" sort
  },
  { timestamps: true }
);

productSchema.index({ price: 1 });
productSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Product', productSchema);
