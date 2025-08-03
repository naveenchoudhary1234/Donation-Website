const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const donationRoutes = require('./routes/donationRoutes');
const missionRoutes = require('./routes/missionRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/donations', donationRoutes);
app.use('/api/missions', missionRoutes);

app.get('/', (req, res) => {
  res.send('Donation Website Backend Running');
});

module.exports = app;