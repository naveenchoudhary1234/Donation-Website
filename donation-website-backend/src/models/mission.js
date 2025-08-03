

const mongoose = require('mongoose');

const missionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  stats: Object,
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Mission', missionSchema);