const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true }, 
  type: { type: String, enum: ['one-time', 'monthly'], default: 'one-time' },
  method: { type: String, required: true },
  anonymous: { type: Boolean, default: false },
  razorpay_payment_id: { type: String },
  razorpay_order_id: { type: String },
  razorpay_signature: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Donation', donationSchema);