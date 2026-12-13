import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  customer: { name: String, email: String, phone: String },
  items: [{ product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' }, name: String, size: String, quantity: { type: Number, default: 1 }, price: Number }],
  shipping: { address: String, city: String, country: String, postalCode: String },
  total: { type: Number, default: 0 },
  status: { type: String, enum: ['Pending', 'Paid', 'Packing', 'Shipped', 'Delivered', 'Cancelled'], default: 'Pending' },
  paymentMethod: { type: String, default: 'Online' },
}, { timestamps: true });

export default mongoose.models.Order || mongoose.model('Order', orderSchema);
