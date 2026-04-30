const express = require('express');
const router = express.Router();
const leadService = require('../services/leadService');

router.get('/', (req, res) => {
  res.json(leadService.getLeads());
});

router.post('/', (req, res) => {
  const { sessionId, name, phone, business, request, product, quantity, chatHistory } = req.body;
  if (!name || !phone || !business || !request) {
    return res.status(400).json({ error: 'name, phone, business, and request are required' });
  }

  const newLead = leadService.createLead({ sessionId, name, phone, business, request, product, quantity, chatHistory });
  res.status(201).json(newLead);
});

router.get('/session/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  const lead = leadService.getLeadBySessionId(sessionId);
  if (!lead) {
    return res.status(404).json({ error: 'Lead not found for session' });
  }
  res.json(lead);
});

router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const lead = leadService.updateLeadStatus(id, status);
  if (!lead) {
    return res.status(404).json({ error: 'Lead not found' });
  }
  res.json(lead);
});

router.get('/:id/assistant', (req, res) => {
  const { id } = req.params;
  const lead = leadService.getLeadById(id);
  if (!lead) {
    return res.status(404).json({ error: 'Lead not found' });
  }
  res.json(leadService.getLeadAssistant(lead));
});

module.exports = router;
