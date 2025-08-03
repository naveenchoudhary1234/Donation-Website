

const express = require('express');
const { getMissions, createMission } = require('../controllers/missionController');
const { protect } = require('../middlewares/authMiddleware');
const router = express.Router();

router.get('/', getMissions);
router.post('/', protect, createMission);

module.exports = router;