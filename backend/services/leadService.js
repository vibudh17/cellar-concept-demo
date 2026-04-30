const { products, leads } = require('../data/mockData');
const { v4: uuidv4 } = require('uuid');

const pricingMap = {
  Bordeaux: 1400,
  Chardonnay: 950,
  Champagne: 1700,
  Wine: 1200
};

const bundleCatalog = {
  Bordeaux: {
    title: 'Bordeaux Hospitality Bundle',
    items: ['Crystal glass set', 'Oak decanter', 'Premium tasting notes'],
    savings: '10% off bundle'
  },
  Chardonnay: {
    title: 'Chardonnay Celebration Bundle',
    items: ['Stemmed wine glasses', 'Bottle stopper', 'Cheese pairing guide'],
    savings: '8% off bundle'
  },
  Champagne: {
    title: 'Champagne Celebration Bundle',
    items: ['Flute set', 'Champagne cooler', 'Gift packaging'],
    savings: '12% off bundle'
  },
  Wine: {
    title: 'Signature Wine Bundle',
    items: ['Wine glasses', 'Corkscrew', 'Tasting notes'],
    savings: '5% off bundle'
  }
};

const getPreferredProduct = (phone, fallbackProduct) => {
  const previous = leads.filter((lead) => lead.phone === phone);
  if (!previous.length) return fallbackProduct;
  const counts = previous.reduce((acc, lead) => {
    acc[lead.product] = (acc[lead.product] || 0) + 1;
    return acc;
  }, {});
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || fallbackProduct;
};

const getCustomerType = (quantity, totalOrders) => {
  if (quantity >= 10 || totalOrders >= 4) return 'High';
  if (quantity >= 5 || totalOrders >= 2) return 'Medium';
  return 'Low';
};

const getSegment = (totalOrders, customerType) => {
  if (customerType === 'High') return 'High Value';
  if (totalOrders > 1) return 'Repeat';
  return 'New';
};

const getScoreValue = (quantity, totalOrders) => Math.min(100, quantity * 8 + totalOrders * 15);

const getWorkflowStage = (status, scoreBadge) => {
  if (status === 'Closed') return 'Closed';
  if (status === 'Contacted') return scoreBadge === 'Hot' ? 'Assigned' : 'Qualified';
  return 'Created';
};

const getBundleSuggestion = (productName) => {
  return bundleCatalog[productName] || bundleCatalog.Wine;
};

const getHistorySummary = (previous, business, product) => {
  if (!previous.length) {
    return `New opportunity with ${business}. Recommended product is ${product}.`;
  }
  const last = previous[0];
  return `Repeat customer. Previously ordered ${last.quantity} cases of ${last.product} from ${last.business}.`;
};

const getFollowUpCount = (lead) => {
  if (!lead.createdAt) return 0;
  const daysOpen = Math.floor((Date.now() - new Date(lead.createdAt).getTime()) / (1000 * 60 * 60 * 24));
  return Math.min(4, Math.floor(daysOpen / 2));
};

const createLead = ({ sessionId, name, phone, business, request, product, quantity, chatHistory = [] }) => {
  const productName = product || 'Wine';
  const previous = leads.filter((entry) => entry.phone === phone);
  const totalOrders = previous.length + 1;
  const preferredProduct = getPreferredProduct(phone, productName);
  const customerType = getCustomerType(quantity || 0, totalOrders);
  const score = getScoreValue(quantity || 0, totalOrders);
  const scoreBadge = score >= 60 ? 'Hot' : score >= 35 ? 'Warm' : 'Cold';
  const segment = getSegment(totalOrders, customerType);
  const bundleSuggestion = getBundleSuggestion(productName);
  const estimatedValue = (pricingMap[productName] || pricingMap.Wine) * (quantity || 0);
  const workflowStage = getWorkflowStage('New', scoreBadge);
  const createdAt = new Date().toISOString();
  const lastOrderDate = previous.length ? previous[0].lastOrderDate || new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString() : createdAt;

  const newLead = {
    id: uuidv4(),
    sessionId: sessionId || null,
    name,
    phone,
    business,
    request,
    product: productName,
    quantity: quantity || 0,
    chatHistory,
    status: 'New',
    totalOrders,
    lastOrderDate,
    preferredProduct,
    customerType,
    segment,
    score,
    scoreBadge,
    bundleSuggestion,
    estimatedValue,
    followUpCount: getFollowUpCount({ createdAt }),
    historySummary: getHistorySummary(previous, business, productName),
    workflowStage,
    createdAt,
    updatedAt: createdAt,
    actions: [
      { step: 'Created', label: 'Lead created', timestamp: createdAt }
    ]
  };

  leads.unshift(newLead);
  return newLead;
};

const updateLeadStatus = (id, status) => {
  const lead = leads.find((entry) => entry.id === id);
  if (!lead) return null;
  lead.status = status;
  lead.scoreBadge = status === 'Closed' ? 'Warm' : lead.scoreBadge;
  lead.workflowStage = getWorkflowStage(status, lead.scoreBadge);
  lead.updatedAt = new Date().toISOString();
  lead.actions.push({ step: status, label: `Status updated to ${status}`, timestamp: lead.updatedAt });
  return lead;
};

const getLeads = () => leads;

const getLeadById = (id) => leads.find((lead) => lead.id === id);

const getLeadBySessionId = (sessionId) => leads.find((lead) => lead.sessionId === sessionId);

const getLeadAssistant = (lead) => {
  if (!lead) return null;
  const discount = lead.scoreBadge === 'Hot' ? '15% discount on 12+ cases' : '7% introductory discount';
  const bundle = lead.bundleSuggestion ? lead.bundleSuggestion.title : 'Signature wine bundle';
  const nextAction = lead.scoreBadge === 'Hot'
    ? 'Call immediately and confirm delivery for the best retention.'
    : 'Send a follow-up message with product availability and value details.';
  const followUpSuggestion = lead.status === 'New' && lead.followUpCount >= 2
    ? `Hi ${lead.name}, just checking if you are still interested in ${lead.product}. We can reserve inventory for you.`
    : `Reach out with a gentle update and remind them that ${lead.product} is moving fast.`;

  return {
    discount,
    bundle,
    nextAction,
    historySummary: lead.historySummary,
    bestProductPitch: lead.preferredProduct || lead.product,
    followUpSuggestion
  };
};

module.exports = {
  createLead,
  updateLeadStatus,
  getLeads,
  getLeadById,
  getLeadBySessionId,
  getLeadAssistant,
  getBundleSuggestion
};
