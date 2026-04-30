const { products } = require('../data/mockData');

const quickReplyOptions = ['I want 10 cases of Bordeaux', 'Check stock', 'Top selling product'];

const getNormalizedText = (text) => text.toLowerCase().replace(/[^a-z]/g, '');

const levenshteinDistance = (a, b) => {
  const matrix = Array.from({ length: b.length + 1 }, (_, i) => [i]);
  for (let j = 0; j <= a.length; j += 1) matrix[0][j] = j;
  for (let i = 1; i <= b.length; i += 1) {
    for (let j = 1; j <= a.length; j += 1) {
      const cost = a[j - 1] === b[i - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }
  return matrix[b.length][a.length];
};

const findProduct = (query) => {
  const lower = query.toLowerCase();
  const normalizedQuery = getNormalizedText(query);

  const directMatch = products.find((product) => {
    if (lower.includes(product.name.toLowerCase())) return true;
    if (product.aliases?.some((alias) => lower.includes(alias.toLowerCase()))) return true;
    return false;
  });
  if (directMatch) return directMatch;

  let bestMatch = null;
  let bestDistance = Infinity;
  products.forEach((product) => {
    const nameDistance = levenshteinDistance(normalizedQuery, getNormalizedText(product.name));
    if (nameDistance < bestDistance) {
      bestDistance = nameDistance;
      bestMatch = product;
    }
    product.aliases?.forEach((alias) => {
      const aliasDistance = levenshteinDistance(normalizedQuery, getNormalizedText(alias));
      if (aliasDistance < bestDistance) {
        bestDistance = aliasDistance;
        bestMatch = product;
      }
    });
  });

  return bestMatch && bestDistance <= 2 ? bestMatch : null;
};

const findProducts = (query) => {
  const lower = query.toLowerCase();
  return products.filter((product) => {
    if (lower.includes(product.name.toLowerCase())) return true;
    return product.aliases?.some((alias) => lower.includes(alias.toLowerCase()));
  });
};

const isRecommendationQuery = (message) => /recommend|suggest|best wine|what wine|restaurant|event|dinner/i.test(message);

const isProductAvailabilityQuery = (message) => /do you have|have .*\?|available|availability|stock|how many|how much/i.test(message);

const isPhoneOnlyText = (message) => {
  const numeric = message.replace(/[^0-9+]/g, '');
  return /^\+?[0-9]{10,15}$/.test(numeric);
};

const formatInventoryResponse = () => {
  return products
    .map((product) => {
      const lowTag = product.stock <= product.threshold ? ' — low stock' : '';
      return `${product.name}: ${product.stock} cases${lowTag}`;
    })
    .join('; ');
};

const extractQuantity = (message) => {
  const match = message.match(/(\d+)\s*(cases|case|bottles)?/i);
  if (!match) return null;
  return Number(match[1]);
};

const extractPhone = (message) => {
  const match = message.replace(/\D/g, '').match(/(\d{10,15})$/);
  return match ? match[1] : null;
};

const extractName = (message) => {
  const patterns = [/my name is\s+([a-z ]+)/i, /i am\s+([a-z ]+)/i, /name is\s+([a-z ]+)/i];
  for (const pattern of patterns) {
    const match = message.match(pattern);
    if (match) return match[1].trim();
  }
  return null;
};

const extractBusiness = (message) => {
  if (/bar|restaurant|hotel|wine shop|cellar|importer|distributor/i.test(message)) {
    return message.trim();
  }
  return null;
};

const buildBundle = (productName) => {
  const bundleMap = {
    Bordeaux: ['Crystal wine glasses', 'Oak decanter', 'Premium corkscrew'],
    Chardonnay: ['Stemmed wine glasses', 'Bottle stopper', 'Cheese pairing notes'],
    Champagne: ['Flute set', 'Champagne cooler', 'Gift packaging']
  };
  return bundleMap[productName] || ['Wine glasses', 'Corkscrew', 'Gift wrap'];
};

const getAlternativeSuggestion = (product, requestedQty = 0) => {
  if (!product) return '';
  const alternatives = product.alternatives
    .map((altName) => {
      const alt = products.find((p) => p.name === altName);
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
      const lowTag = product.stock <= product.threshold ? ' — Low stock' : '';
      return `${product.name}: ${product.stock} cases${lowTag}`;
    })
    .join('; ');
};

const buildMemoryReference = (memory, message) => {
  if (!memory?.lastProduct) return null;
  if (/\b(that|same|previous|earlier|it|still)\b/i.test(message)) {
    return `I still have your earlier ${memory.lastProduct} request in mind. `;
  }
  if (/\b(remember|prior|before|last time)\b/i.test(message)) {
    return `Yes, I remember you were interested in ${memory.lastProduct}. `;
  }
  return null;
};

const getTopSellingProduct = () => {
  return null;
};

const generateResponse = (message, context = {}) => {
  const normalized = message.trim().toLowerCase();
  const memory = context.conversationMemory || {};
  const productsFound = findProducts(message);
  const product = findProduct(message) || (memory.lastProduct && products.find((item) => item.name.toLowerCase() === memory.lastProduct.toLowerCase()));
  const quantity = extractQuantity(message);
  const phone = extractPhone(message);
  const isPhoneText = isPhoneOnlyText(message);
  const name = extractName(message);
  const business = context.expected === 'askBusiness' ? extractBusiness(message) : null;

  const reply = {
    text: '',
    orderSummary: null,
    nextStep: null,
    leadFields: {},
    quickReplies: quickReplyOptions,
    memory: { ...memory }
  };

  if (/inactive|inactive customers|not ordered|no order/i.test(message)) {
    const inactiveText = 'I’ve flagged customers who have not reordered in 30+ days for re-engagement.';
    reply.text = inactiveText;
    return reply;
  }

  if (/top selling|best selling|top product/i.test(message)) {
    reply.text = 'Right now Bordeaux is performing well in the demo, followed by Champagne and Chardonnay.';
    return reply;
  }

  if (isRecommendationQuery(message)) {
    if (productsFound.length === 1) {
      const found = productsFound[0];
      const altText = getAlternativeSuggestion(found, 0);
      reply.text = `${found.name} is a great choice for restaurant or hospitality orders. ${altText}`;
      return reply;
    }
    reply.text = `I recommend Bordeaux for premium events, Champagne for celebrations, and Chardonnay for food pairing. Let me know the use case or target volume.`;
    return reply;
  }

  if (/check availability|availability|stock/i.test(message)) {
    reply.text = `Inventory summary: ${buildInventorySummary()}`;
    return reply;
  }

  if (productsFound.length > 1 && !quantity) {
    const productList = productsFound.map((item) => `${item.name} (${item.stock} cases available)`).join(', ');
    reply.text = `I see interest in multiple wines: ${productList}. Please tell me how many cases for each or which one to prioritize.`;
    return reply;
  }

  if (product && !quantity && isProductAvailabilityQuery(message)) {
    const altText = getAlternativeSuggestion(product, 0);
    reply.text = `${product.name} has ${product.stock} cases available. ${altText}`;
    return reply;
  }

  if (product && !quantity && !isRecommendationQuery(message) && /\b(i want|i need|i'd like|i would like|looking for|interested in)\b/i.test(message)) {
    const altText = getAlternativeSuggestion(product, 0);
    memory.lastProduct = product.name;
    reply.text = `${product.name} is available with ${product.stock} cases in stock. ${altText}`;
    reply.memory = memory;
    return reply;
  }

  if (/\b(help|hi|hello|hey)\b/i.test(message) && !/cases|bordeaux|chardonnay|champagne/i.test(message)) {
    reply.text = 'Hello! I am Cellar Concept’s sales assistant. What wine are you looking for today?';
    return reply;
  }

  if (!product && /\b(i want|i need|looking for|interested in|do you have|have)\b/i.test(message)) {
    reply.text = `I couldn't find that wine in the current catalog. We have Bordeaux, Chardonnay, and Champagne. ${formatInventoryResponse()}`;
    return reply;
  }

  if (context.expected === 'askPhone' && phone) {
    const capturedPhone = phone;
    reply.text = `Got it. Lastly, what business or venue should I note for this order?`;
    reply.nextStep = 'askBusiness';
    reply.leadFields = { phone: capturedPhone, ...context.partialLead };
    reply.memory = memory;
    return reply;
  }

  if (context.expected === 'askPhone' && isPhoneText) {
    const capturedPhone = message.replace(/[^0-9+]/g, '').trim();
    reply.text = `Got it. Lastly, what business or venue should I note for this order?`;
    reply.nextStep = 'askBusiness';
    reply.leadFields = { phone: capturedPhone, ...context.partialLead };
    reply.memory = memory;
    return reply;
  }

  if (context.expected === 'askName' && isPhoneText) {
    const capturedPhone = message.replace(/[^0-9+]/g, '').trim();
    reply.text = `Got it. Lastly, what business or venue should I note for this order?`;
    reply.nextStep = 'askBusiness';
    reply.leadFields = { phone: capturedPhone, ...context.partialLead };
    reply.memory = memory;
    return reply;
  }

  if (!product && quantity && /\b(cases|case|bottles)\b/i.test(message)) {
    reply.text = `I couldn't identify the exact wine, but here is the current stock: ${buildInventorySummary()}`;
    return reply;
  }

  if (product && quantity) {
    const altText = getAlternativeSuggestion(product, quantity);
    const lowStock = product.stock <= product.threshold;
    const orderSummary = {
      product: product.name,
      quantity,
      recommendations: product.related.slice(0, 2),
      alternatives: product.alternatives.slice(0, 2),
      lowStock,
      currentStock: product.stock,
      bundle: buildBundle(product.name),
      suggestedDiscount: quantity >= 10 ? '12% off for 10+ cases' : '8% introductory discount',
      status: 'New'
    };

    memory.lastProduct = product.name;
    memory.lastQuantity = quantity;
    memory.lastRequest = `${quantity} cases of ${product.name}`;

    reply.text = `Great news — we can reserve ${quantity} cases of ${product.name}. ${altText} Please share your name so I can reserve this for you.`;
    reply.orderSummary = orderSummary;
    reply.nextStep = 'askName';
    reply.leadFields = { request: `${quantity} cases of ${product.name}`, product: product.name, quantity };
    reply.memory = memory;
    return reply;
  }

  if (context.expected === 'askName' || name) {
    const capturedName = name || message.trim();
    reply.text = `Thanks, ${capturedName}. Can I also have your phone number?`;
    reply.nextStep = 'askPhone';
    reply.leadFields = { name: capturedName, ...context.partialLead };
    reply.memory = memory;
    return reply;
  }

  if (context.expected === 'askPhone' || phone) {
    const capturedPhone = phone || message.replace(/[^0-9+]/g, '').trim();
    reply.text = `Got it. Lastly, what business or venue should I note for this order?`;
    reply.nextStep = 'askBusiness';
    reply.leadFields = { phone: capturedPhone, ...context.partialLead };
    reply.memory = memory;
    return reply;
  }

  if (context.expected === 'askBusiness' || business) {
    const capturedBusiness = business || message.trim();
    const productName = context.partialLead?.product || (product && product.name) || 'Wine';
    const matchedProduct = products.find((item) => item.name === productName);
    const lowStock = matchedProduct ? matchedProduct.stock <= matchedProduct.threshold : false;

    reply.text = `Perfect. I’ve reserved the request and created a lead for your order. I will send a summary shortly.`;
    reply.orderSummary = {
      product: productName,
      quantity: context.partialLead?.quantity || quantity || 1,
      alternatives: matchedProduct ? matchedProduct.alternatives.slice(0, 2) : ['Chardonnay', 'Champagne'],
      recommendations: matchedProduct ? matchedProduct.related.slice(0, 2) : [],
      bundle: buildBundle(productName),
      suggestedDiscount: quantity >= 10 ? '12% off for 10+ cases' : '8% introductory discount',
      lowStock,
      currentStock: matchedProduct ? matchedProduct.stock : 0,
      status: 'New'
    };
    reply.nextStep = 'complete';
    reply.leadFields = { business: capturedBusiness, ...context.partialLead };
    reply.memory = memory;
    return reply;
  }

  if (/status|lead|dashboard/i.test(message)) {
    reply.text = 'You can see all captured leads, activity, and AI sales guidance on the dashboard.';
    reply.memory = memory;
    return reply;
  }

  reply.text = 'I’m here to help with case orders for Bordeaux, Chardonnay, or Champagne. For example: "I want 10 cases of Bordeaux."';
  reply.memory = memory;
  return reply;
};

module.exports = { generateResponse };
