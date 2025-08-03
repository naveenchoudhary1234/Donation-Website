const Donation = require('../models/donation');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail'); // We will create this file next

// Initialize Razorpay
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// CREATE RAZORPAY ORDER
exports.createRazorpayOrder = async (req, res) => {
    try {
        const { amount } = req.body;
        const options = {
            amount: amount, // amount in the smallest currency unit
            currency: "INR",
            receipt: `receipt_order_${new Date().getTime()}`,
        };

        const order = await razorpay.orders.create(options);
        if (!order) return res.status(500).send("Error creating order");

        res.json(order);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// VERIFY PAYMENT AND CREATE DONATION
exports.verifyPayment = async (req, res) => {
    try {
        const {
            razorpay_payment_id,
            razorpay_order_id,
            razorpay_signature,
            amount,
            donationType,
            paymentMethod,
            isAnonymous
        } = req.body;

        // 1. Verify Signature
        const generated_signature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(razorpay_order_id + "|" + razorpay_payment_id)
            .digest('hex');

        if (generated_signature !== razorpay_signature) {
            return res.status(400).json({ message: 'Payment verification failed. Invalid signature.' });
        }

        // 2. Save donation to the database
        const newDonation = await Donation.create({
            user: req.user.id,
            amount: amount, // amount is already in paise
            type: donationType,
            method: paymentMethod,
            anonymous: isAnonymous,
            razorpay_payment_id,
            razorpay_order_id,
            razorpay_signature
        });
        
        // 3. Send confirmation email
        const user = req.user; // from authMiddleware
        const emailSubject = 'Thank you for your donation!';
        const emailText = `Dear ${user.name},\n\nThank you for your generous donation of ₹${amount / 100} to MAB CORP Foundation. Your support helps us make a real difference.\n\nYou can view your donation details in your account.\n\nSincerely,\nThe MAB CORP Foundation Team`;

        await sendEmail({
            to: user.email,
            subject: emailSubject,
            text: emailText,
        });

        res.status(201).json({ 
            message: 'Donation successful and verified!',
            donation: newDonation 
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// GET ALL DONATIONS (for admin)
exports.getDonations = async (req, res) => {
  try {
    const donations = await Donation.find().populate('user', 'name email');
    res.json(donations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};