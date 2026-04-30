const express = require('express');
const router = express.Router();
const analyticsService = require('../services/analyticsService');

router.get('/', (req, res) => {
  const summary = analyticsService.getExecutiveSummary();
  res.json(summary);
});

module.exports = router;
