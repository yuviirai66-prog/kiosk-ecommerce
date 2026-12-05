const mongoose = require('mongoose');
const { ORDER_STATUSES, PAYMENT_METHODS, PAYMENT_STATUSES } = require('../utils/constants');

// Items and address are stored as SNAPSHOTS so old orders never change
// even if the product price or the user's address is edited later.
const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name: { type: String, required: true },
  image: { type: String, default: '' },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  variant: { type: Object, default: {} },
}, { minimize: false });

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    orderNumber: { type: String, required: true, unique: true },
    items: { type: [orderItemSchema], validate: (v) => v.length > 0 },
    addressSnapshot: {
      fullName: String, phone: String, line1: String, line2: String, city: String, state: String, pincode: String,
    },
    totals: { subtotal: Number, shipping: Number, tax: Number, total: Number },
    paymentMethod: { type: String, enum: PAYMENT_METHODS, required: true },
    paymentStatus: { type: String, enum: PAYMENT_STATUSES, default: 'pending' },
    orderStatus: { type: String, enum: ORDER_STATUSES, default: 'Placed', index: true },
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model('Order', orderSchema);
