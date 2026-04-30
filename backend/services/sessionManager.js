const { v4: uuidv4 } = require('uuid');

const STATES = {
  IDLE: 'IDLE',
  INTENT_DETECTION: 'INTENT_DETECTION',
  PRODUCT_SELECTION: 'PRODUCT_SELECTION',
  INVENTORY_VALIDATION: 'INVENTORY_VALIDATION',
  OFFER_ALTERNATIVES: 'OFFER_ALTERNATIVES',
  LEAD_CAPTURE: 'LEAD_CAPTURE',
  ORDER_CONFIRMATION: 'ORDER_CONFIRMATION',
  COMPLETED: 'COMPLETED'
};

const sessions = {};

const createEmptySession = (sessionId = uuidv4()) => ({
  id: sessionId,
  state: STATES.IDLE,
  product: null,
  quantity: null,
  stock: null,
  intent: null,
  history: [],
  lastMessageHash: null,
  lastResponse: null,
  lead: {
    name: null,
    phone: null,
    business: null,
    captured: false
  },
  orderConfirmed: false
});

const getSession = (sessionId) => {
  if (!sessionId) {
    throw new Error('sessionId is required');
  }
  if (!sessions[sessionId]) {
    sessions[sessionId] = createEmptySession(sessionId);
  }
  return sessions[sessionId];
};

const resetSession = (sessionId) => {
  if (!sessionId) {
    throw new Error('sessionId is required');
  }
  sessions[sessionId] = createEmptySession(sessionId);
  return sessions[sessionId];
};

module.exports = {
  STATES,
  getSession,
  resetSession
};
