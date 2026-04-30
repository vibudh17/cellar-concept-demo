const express = require('express');
const router = express.Router();
const analyticsService = require('../services/analyticsService');

router.get('/', (req, res) => {
  const events = analyticsService.getActivityEvents();
  res.json(events);
});

module.exports = router;
