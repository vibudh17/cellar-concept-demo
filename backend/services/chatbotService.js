const { products, leads } = require('../data/mockData');

const quickReplyOptions = ['Order Wine', 'Check Availability', 'Top selling product'];

const findProduct = (query) => {
  const lower = query.toLowerCase();
  return products.find((product) => lower.includes(product.name.toLowerCase()));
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

const getTopSellingProduct = () => {
  const counts = leads.reduce((acc, lead) => {
    acc[lead.product] = (acc[lead.product] || 0) + lead.quantity;
    return acc;
  }, {});
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  if (!sorted.length) return null;
  return { product: sorted[0][0], quantity: sorted[0][1] };
};

const getInactiveCustomers = () => {
  const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
  return leads
    .filter((lead) => new Date(lead.lastOrderDate || lead.createdAt).getTime() < cutoff)
    .map((lead) => lead.name)
    .slice(0, 3);
};

const buildInventorySummary = () => {
  return products
    .map((product) => {
      const lowTag = product.stock <= product.threshold ? ' — Low stock' : '';
      return `${product.name}: ${product.stock} cases${lowTag}`;
    })
    .join('; ');
};

const buildSuggestedText = (product) => {
  if (!product) return 'I can help you with our featured wines.';
  return `We have ${product.stock} cases of ${product.name} and I can also suggest ${product.alternatives.join(' or ')}.`;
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

const generateResponse = (message, context = {}) => {
  const normalized = message.trim().toLowerCase();
  const product = findProduct(message);
  const quantity = extractQuantity(message);
  const phone = extractPhone(message);
  const name = extractName(message);
  const business = extractBusiness(message);

  const reply = {
    text: '',
    orderSummary: null,
    nextStep: null,
    leadFields: {},
    quickReplies: quickReplyOptions
  };

  if (/inactive|inactive customers|not ordered|no order/i.test(message)) {
    const inactive = getInactiveCustomers();
    reply.text = inactive.length
      ? `I found ${inactive.length} customers who have not ordered recently: ${inactive.join(', ')}.`
      : 'No inactive customer signals in the current dataset. Great job keeping customers engaged!';
    return reply;
  }

  if (/top selling|best selling|top product/i.test(message)) {
    const top = getTopSellingProduct();
    reply.text = top
      ? `Top seller right now is ${top.product} with ${top.quantity} cases ordered in the demo data.`
      : 'I do not have sales data yet, but we can start capturing orders now.';
    return reply;
  }

  if (/check availability|availability|stock/i.test(message)) {
    reply.text = `Inventory summary: ${buildInventorySummary()}`;
    return reply;
  }

  if (/\b(help|hi|hello|hey)\b/i.test(message) && !/cases|bordeaux|chardonnay|champagne/i.test(message)) {
    reply.text = 'Hello! I am Cellar Concept’s sales assistant. What wine are you looking for today?';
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
      currentStock: product.stock
    };

    if (product.stock >= quantity) {
      reply.text = `Great news — we can fulfill ${quantity} cases of ${product.name}. ${altText} Please share your name so I can reserve this for you.`;
      reply.orderSummary = orderSummary;
      reply.nextStep = 'askName';
      reply.leadFields = { request: `${quantity} cases of ${product.name}`, product: product.name, quantity };
      return reply;
    }

    if (product.stock === 0) {
      reply.text = `We’re currently out of ${product.name}. ${altText} Please let me know which alternative you would like, and share your name so I can prepare a tailored offer.`;
      reply.orderSummary = orderSummary;
      reply.nextStep = 'askName';
      reply.leadFields = { request: `${quantity} cases of ${product.name}`, product: product.name, quantity };
      return reply;
    }

    reply.text = `We currently have only ${product.stock} cases of ${product.name}. ${altText} Would you like to confirm one of the alternatives? Also, please share your name so I can prepare a tailored offer.`;
    reply.orderSummary = orderSummary;
    reply.nextStep = 'askName';
    reply.leadFields = { request: `${quantity} cases of ${product.name}`, product: product.name, quantity };
    return reply;
  }

  if (context.expected === 'askName' || name) {
    const capturedName = name || message.trim();
    reply.text = `Thanks, ${capturedName}. Can I also have your phone number?`;
    reply.nextStep = 'askPhone';
    reply.leadFields = { name: capturedName, ...context.partialLead };
    return reply;
  }

  if (context.expected === 'askPhone' || phone) {
    const capturedPhone = phone || message.replace(/[^0-9+]/g, '').trim();
    reply.text = `Got it. Lastly, what business or venue should I note for this order?`;
    reply.nextStep = 'askBusiness';
    reply.leadFields = { phone: capturedPhone, ...context.partialLead };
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
      lowStock,
      currentStock: matchedProduct ? matchedProduct.stock : 0,
      status: 'New'
    };
    reply.nextStep = 'complete';
    reply.leadFields = { business: capturedBusiness, ...context.partialLead };
    return reply;
  }

  if (/status|lead|dashboard/i.test(message)) {
    reply.text = 'You can see all captured leads and statuses on the admin dashboard.';
    return reply;
  }

  reply.text = 'I’m here to help with case orders for Bordeaux, Chardonnay, or Champagne. For example: "I want 10 cases of Bordeaux."';
  return reply;
};

module.exports = { generateResponse };
