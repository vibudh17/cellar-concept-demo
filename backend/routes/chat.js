const express = require('express');
const router = express.Router();
const conversationStateMachine = require('../services/conversationStateMachine');

const getSessionId = (req) => req.headers['x-session-id'] || req.body.sessionId || 'default';

router.post('/', (req, res) => {
  const sessionId = getSessionId(req);
  const { message } = req.body;
  if (!message) {
    return res.status(400).json({ error: 'message is required' });
  }

  const result = conversationStateMachine.processMessage(sessionId, message);
  return res.json({
    sessionId,
    reply: result.reply,
    state: result.state,
    actions: result.actions,
    data: result.data,
    session: conversationStateMachine.getSession(sessionId)
  });
});

router.post('/reset', (req, res) => {
  const sessionId = getSessionId(req);
  const session = conversationStateMachine.resetSession(sessionId);
  return res.json({ sessionId, session });
});

router.get('/session/:sessionId', (req, res) => {
  const sessionId = req.params.sessionId;
  if (!sessionId) {
    return res.status(400).json({ error: 'sessionId is required' });
  }
  const session = conversationStateMachine.getSession(sessionId);
  return res.json({ sessionId, session });
});

module.exports = router;
