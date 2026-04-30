const { products } = require('../data/mockData');
const leadService = require('./leadService');
const sessionManager = require('./sessionManager');
const { getSession, resetSession, STATES } = sessionManager;


const normalize = (text = '') => text.toLowerCase().trim();

const extractQuantity = (message) => {
  const normalized = normalize(message);
  const phone = extractPhone(message);
  if (phone) {
    return null;
  }
  const match = normalized.match(/(\d+)\s*(cases|case|bottles?|units?)\b/);
  if (!match) return null;
  return Number(match[1]);
};

const extractPhone = (message) => {
  const digits = message.replace(/[^0-9+]/g, '');
  if (!digits) return null;
  const normalized = digits.replace(/[^0-9]/g, '');
  if (normalized.length < 10 || normalized.length > 15) return null;
  return digits;
};

const isPhoneOnlyText = (message) => {
  const cleaned = message.trim();
  return /^\+?[0-9][0-9\s\-]{8,}[0-9]$/.test(cleaned);
};

const extractName = (message) => {
  const patterns = [/my name is\s+([a-z ]+)/i, /i am\s+([a-z ]+)/i, /name is\s+([a-z ]+)/i];
  for (const pattern of patterns) {
    const match = message.match(pattern);
    if (match) return match[1].trim();
  }
  if (/^[a-z]+\s+[a-z]+$/i.test(message.trim())) {
    return message.trim();
  }
  return null;
};

const extractBusiness = (message) => {
  if (/restaurant|hotel|bar|wine shop|cellar|importer|distributor|venue/i.test(message)) {
    return message.trim();
  }
  return null;
};

const isYes = (message) => /\b(yes|yep|sure|confirm|okay|ok|please do|go ahead|sounds good|that works)\b/i.test(message);
const isNo = (message) => /\b(no|nah|not now|stop|no thanks|don\'t|don’t)\b/i.test(message);
const isCancel = (message) => /\b(cancel|abort|never mind|forget it|start over)\b/i.test(message);

const getProductByName = (message) => {
  const lower = normalize(message);
  return products.find((product) => {
    if (lower.includes(product.name.toLowerCase())) return true;
    if (product.aliases?.some((alias) => lower.includes(alias.toLowerCase()))) return true;
    return false;
  });
};

const findProducts = (message) => {
  const lower = normalize(message);
  return products.filter((product) => {
    if (lower.includes(product.name.toLowerCase())) return true;
    return product.aliases?.some((alias) => lower.includes(alias.toLowerCase()));
  });
};

const getAlternativeSuggestion = (product, requestedQty = 0) => {
  if (!product) return '';
  const alternatives = product.alternatives
    .map((altName) => {
      const alt = products.find((item) => item.name === altName);
      return `${alt.name} (${alt.stock} cases available)`;
    })
    .join(', ');

  if (product.stock === 0) {
    return `We’re currently out of ${product.name}. I recommend: ${alternatives}.`;
  }

  if (requestedQty > product.stock) {
    return `We only have ${product.stock} cases of ${product.name}. I recommend: ${alternatives}.`;
  }

  if (product.stock <= 5) {
    return `${product.name} is low on stock with only ${product.stock} cases left. You may also consider ${alternatives}.`;
  }

  return `I can also offer ${alternatives}.`;
};

const buildInventorySummary = () => {
  return products
    .map((product) => {
      const lowTag = product.stock <= product.threshold ? ' — low stock' : '';
      return `${product.name}: ${product.stock} cases${lowTag}`;
    })
    .join('; ');
};

const createResponse = (session, reply, actions = [], data = {}) => {
  const payload = { reply, state: session.state, actions, data };
  session.lastResponse = payload;
  return payload;
};

const addHistory = (session, role, text) => {
  session.history.push({ role, text, timestamp: new Date().toISOString() });
};

const isRecommendationQuery = (message) => /recommend|suggest|best wine|restaurant|event|dinner|menu|pairing/i.test(message);
const isAvailabilityQuery = (message) => /availability|available|stock|do you have|have .*\?|how many/i.test(message);
const isOrderIntent = (message) => /\b(i want|i need|i'd like|i would like|looking for|interested in|reserve|book|order)\b/i.test(message);

const buildOrderSummaryText = (session) => {
  const productName = session.product?.name || 'Wine';
  return `Please confirm your order: ${session.quantity} cases of ${productName} for ${session.lead.business || 'your business'}. Contact: ${session.lead.name || 'Name missing'} / ${session.lead.phone || 'Phone missing'}.`;
};

const handleIdle = (session, message) => {
  session.state = STATES.INTENT_DETECTION;
  return handleIntent(session, message);
};

const handleIntent = (session, message) => {
  const intent = isRecommendationQuery(message)
    ? 'RECOMMENDATION'
    : isAvailabilityQuery(message)
    ? 'AVAILABILITY'
    : isOrderIntent(message)
    ? 'ORDER'
    : 'UNKNOWN';

  session.intent = intent;
  const product = getProductByName(message);
  const quantity = extractQuantity(message);
  const productsFound = findProducts(message);

  if (product) {
    session.product = product;
    session.stock = product.stock;
  }

  if (quantity) {
    session.quantity = quantity;
  }

  if (intent === 'RECOMMENDATION') {
    session.state = STATES.IDLE;
    if (product) {
      return {
        text: `${product.name} is a great choice for hospitality and restaurant customers. ${getAlternativeSuggestion(product, 0)}`,
        session
      };
    }
    return {
      text: 'I recommend Bordeaux for premium events, Champagne for celebrations, and Chardonnay for food pairing. Tell me what you need and I will help you select the right cases.',
      session
    };
  }

  if (intent === 'AVAILABILITY') {
    if (product) {
      session.state = STATES.IDLE;
      return {
        text: `${product.name} has ${product.stock} cases available. ${getAlternativeSuggestion(product, 0)}`,
        session
      };
    }
    if (productsFound.length > 1) {
      session.state = STATES.IDLE;
      const list = productsFound.map((item) => `${item.name} (${item.stock} cases)`).join(', ');
      return {
        text: `I see interest in multiple wines: ${list}. Please tell me which one to check or how many cases you need.`,
        session
      };
    }
    session.state = STATES.IDLE;
    return {
      text: `Current inventory: ${buildInventorySummary()}`,
      session
    };
  }

  if (intent === 'ORDER') {
    if (!session.product && productsFound.length === 1) {
      session.product = productsFound[0];
      session.stock = session.product.stock;
    }
    if (session.product && session.quantity) {
      session.state = STATES.INVENTORY_VALIDATION;
      return handleInventoryValidation(session, message);
    }
    session.state = STATES.PRODUCT_SELECTION;
    return promptMissingSelection(session);
  }

  if (session.product && session.quantity) {
    session.state = STATES.INVENTORY_VALIDATION;
    return handleInventoryValidation(session, message);
  }

  if (session.product && !session.quantity) {
    session.state = STATES.PRODUCT_SELECTION;
    return promptMissingSelection(session);
  }

  if (session.quantity && !session.product && session.product === null && session.intent !== 'UNKNOWN') {
    session.state = STATES.PRODUCT_SELECTION;
    return {
      text: 'Which wine would you like to reserve? Bordeaux, Chardonnay, or Champagne?',
      session
    };
  }

  session.state = STATES.IDLE;
  return {
    text: 'Hello! I am Cellar Concept’s sales assistant. I can help you order Bordeaux, Chardonnay, or Champagne. What would you like?',
    session
  };
};

const promptMissingSelection = (session) => {
  if (!session.product) {
    return {
      text: 'Which wine would you like? We currently stock Bordeaux, Chardonnay, and Champagne.',
      session
    };
  }
  if (!session.quantity) {
    return {
      text: `How many cases of ${session.product.name} would you like to reserve?`,
      session
    };
  }
  session.state = STATES.INVENTORY_VALIDATION;
  return handleInventoryValidation(session);
};

const handleProductSelection = (session, message) => {
  const product = session.product || getProductByName(message);
  const quantity = session.quantity || extractQuantity(message);

  if (product) {
    session.product = product;
    session.stock = product.stock;
  }

  if (quantity) {
    session.quantity = quantity;
  }

  if (session.product && session.quantity) {
    session.state = STATES.INVENTORY_VALIDATION;
    return handleInventoryValidation(session, message);
  }

  return promptMissingSelection(session);
};

const handleInventoryValidation = (session, message) => {
  const product = session.product;
  const quantity = session.quantity;

  if (!product) {
    session.state = STATES.PRODUCT_SELECTION;
    return {
      text: 'I could not determine the wine. Which one would you like: Bordeaux, Chardonnay, or Champagne?',
      session
    };
  }

  if (!quantity || quantity <= 0) {
    session.state = STATES.PRODUCT_SELECTION;
    return {
      text: `How many cases of ${product.name} would you like?`,
      session
    };
  }

  session.stock = product.stock;

  if (quantity <= product.stock) {
    session.state = STATES.LEAD_CAPTURE;
    return {
      text: `Good news — we can reserve ${quantity} cases of ${product.name}. Let me capture a few details to finalize your order. What is your full name?`,
      session
    };
  }

  session.state = STATES.OFFER_ALTERNATIVES;
  if (product.stock > 0) {
    return {
      text: `We only have ${product.stock} cases of ${product.name}. Would you like to reserve those, or would you prefer another wine?`,
      session
    };
  }

  return {
    text: `${product.name} is currently out of stock. Would you like to choose another wine instead?`,
    session
  };
};

const handleOfferAlternatives = (session, message) => {
  const product = getProductByName(message);
  const quantity = extractQuantity(message);

  if (isYes(message)) {
    if (session.stock > 0) {
      session.quantity = session.stock;
      session.state = STATES.LEAD_CAPTURE;
      return {
        text: `Great. I will reserve the available ${session.stock} cases of ${session.product.name}. What is your full name?`,
        session
      };
    }
    return {
      text: 'Please tell me which wine you would like instead: Bordeaux, Chardonnay, or Champagne?',
      session
    };
  }

  if (isNo(message)) {
    session.state = STATES.PRODUCT_SELECTION;
    session.quantity = null;
    return {
      text: 'No problem. Which wine would you like instead?',
      session
    };
  }

  if (product) {
    session.product = product;
    session.stock = product.stock;
    if (quantity) {
      session.quantity = quantity;
      session.state = STATES.INVENTORY_VALIDATION;
      return handleInventoryValidation(session, message);
    }
    session.state = STATES.PRODUCT_SELECTION;
    return {
      text: `How many cases of ${product.name} would you like?`,
      session
    };
  }

  if (quantity && session.product) {
    session.quantity = quantity;
    session.state = STATES.INVENTORY_VALIDATION;
    return handleInventoryValidation(session, message);
  }

  return {
    text: 'Would you like the available stock or a different wine? Please reply yes to accept available stock, no to choose another wine, or tell me the wine and quantity.',
    session
  };
};

const handleLeadCapture = (session, message) => {
  const name = session.lead.name || extractName(message);
  const phone = session.lead.phone || extractPhone(message);
  const business = session.lead.business || extractBusiness(message);

  if (!session.lead.name && name) {
    session.lead.name = name;
  }

  if (!session.lead.phone && isPhoneOnlyText(message)) {
    session.lead.phone = message.replace(/[^0-9+]/g, '').trim();
  }

  if (!session.lead.phone && phone) {
    session.lead.phone = phone;
  }

  if (!session.lead.business && business) {
    session.lead.business = business;
  }

  if (!session.lead.name) {
    return {
      text: 'What is your full name so I can reserve this order?',
      session
    };
  }

  if (!session.lead.phone) {
    return {
      text: 'What phone number can I use to contact you about this order?',
      session
    };
  }

  if (!session.lead.business) {
    return {
      text: 'What business or venue is this order for?',
      session
    };
  }

  session.state = STATES.ORDER_CONFIRMATION;
  const summaryText = buildOrderSummaryText(session);
  return {
    text: `${summaryText} Confirm with yes to place the order or say cancel to modify it.`,
    actions: [
      { type: 'confirm_order', label: 'Confirm order' },
      { type: 'modify_order', label: 'Modify order' }
    ],
    data: {
      orderSummary: {
        product: session.product?.name,
        quantity: session.quantity,
        customer: session.lead.name,
        business: session.lead.business,
        phone: session.lead.phone
      }
    },
    session
  };
};

const handleOrderConfirmation = (session, message) => {
  if (isYes(message)) {
    const productName = session.product?.name || 'Wine';
    const requestText = `${session.quantity} cases of ${productName}`;
    const createdLead = leadService.createLead({
      sessionId: session.id,
      name: session.lead.name,
      phone: session.lead.phone,
      business: session.lead.business,
      request: requestText,
      product: productName,
      quantity: session.quantity,
      chatHistory: session.history
    });
    session.lead.captured = true;
    session.orderConfirmed = true;
    session.state = STATES.COMPLETED;
    return {
      text: `Order confirmed. Lead ${createdLead.name} has been created for ${createdLead.quantity} cases of ${createdLead.product}. Thank you!`,
      session,
      lead: createdLead,
      orderSummary: {
        product: createdLead.product,
        quantity: createdLead.quantity,
        customer: createdLead.name,
        business: createdLead.business,
        phone: createdLead.phone,
        suggestedDiscount: createdLead.scoreBadge === 'Hot' ? '15% discount on 12+ cases' : 'Follow up within 2 days for the best close',
        alternatives: [createdLead.preferredProduct || createdLead.product],
        bundle: createdLead.bundleSuggestion?.items || []
      }
    };
  }

  if (isCancel(message)) {
    session.state = STATES.PRODUCT_SELECTION;
    return {
      text: `No problem. What would you like to change about your order? You can update the wine, quantity, or customer details.`,
      session
    };
  }

  if (isNo(message)) {
    session.state = STATES.PRODUCT_SELECTION;
    return {
      text: `Okay, let's update your order. Which wine or quantity should I change?`,
      session
    };
  }

  return {
    text: 'Please confirm your order with yes or say cancel if you want to modify it.',
    session
  };
};

const handleCompleted = (session, message) => {
  if (isOrderIntent(message) || isRecommendationQuery(message) || isAvailabilityQuery(message)) {
    const refreshed = resetSession(session.id);
    return handleIdle(refreshed, message);
  }

  return {
    text: 'Your last order is complete. If you want to place a new order, just tell me what you need.',
    session
  };
};

const normalizeForHash = (text = '') => text.toLowerCase().trim().replace(/\s+/g, ' ');
const hashMessage = (state, message) => require('crypto').createHash('sha256').update(`${state}:${normalizeForHash(message)}`).digest('hex');

const processMessage = (sessionId, message) => {
  const session = getSession(sessionId);
  const trimmed = message?.trim();
  if (!trimmed) {
    return createResponse(session, 'Please send a message so I can assist you.', [], {});
  }

  const messageHash = hashMessage(session.state, trimmed);
  if (session.lastMessageHash === messageHash && session.lastResponse) {
    return session.lastResponse;
  }
  session.lastMessageHash = messageHash;

  addHistory(session, 'user', trimmed);

  let response;
  switch (session.state) {
    case STATES.IDLE:
      response = handleIdle(session, trimmed);
      break;
    case STATES.INTENT_DETECTION:
      response = handleIntent(session, trimmed);
      break;
    case STATES.PRODUCT_SELECTION:
      response = handleProductSelection(session, trimmed);
      break;
    case STATES.INVENTORY_VALIDATION:
      response = handleInventoryValidation(session, trimmed);
      break;
    case STATES.OFFER_ALTERNATIVES:
      response = handleOfferAlternatives(session, trimmed);
      break;
    case STATES.LEAD_CAPTURE:
      response = handleLeadCapture(session, trimmed);
      break;
    case STATES.ORDER_CONFIRMATION:
      response = handleOrderConfirmation(session, trimmed);
      break;
    case STATES.COMPLETED:
      response = handleCompleted(session, trimmed);
      break;
    default:
      session.state = STATES.IDLE;
      response = handleIdle(session, trimmed);
      break;
  }

  if (response && response.session) {
    addHistory(response.session, 'agent', response.text);
  }

  const responseActions = response.actions || [];
  const responseData = response.data || {};
  return createResponse(session, response.text, responseActions, responseData);
};

module.exports = {
  STATES,
  getSession,
  resetSession,
  processMessage
};
