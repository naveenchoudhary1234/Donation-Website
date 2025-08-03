const Mission = require('../models/mission');

exports.getMissions = async (req, res) => {
  try {
    const missions = await Mission.find();
    res.json(missions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createMission = async (req, res) => {
  try {
    const mission = await Mission.create(req.body);
    res.status(201).json(mission);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};