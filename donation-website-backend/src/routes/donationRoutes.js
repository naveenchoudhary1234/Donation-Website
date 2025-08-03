const express = require('express');
const { createDonation, getDonations } = require('../controllers/donationController');
const { protect } = require('../middlewares/authMiddleware');
const router = express.Router();

router.get('/', getDonations);
router.post('/', protect, createDonation);

module.exports = router;