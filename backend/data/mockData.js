const products = [
  {
    id: 'bordeaux',
    name: 'Bordeaux',
    aliases: ['Bordeau', 'Bordaux', 'Bordea'],
    stock: 8,
    threshold: 5,
    description: 'Classic red with structured tannins.',
    alternatives: ['Chardonnay', 'Champagne'],
    related: ['Champagne', 'Chardonnay']
  },
  {
    id: 'chardonnay',
    name: 'Chardonnay',
    aliases: ['Chardoney', 'Chardonay', 'Chardia'],
    stock: 15,
    threshold: 5,
    description: 'Buttery, bright white wine.',
    alternatives: ['Bordeaux', 'Champagne'],
    related: ['Bordeaux', 'Champagne']
  },
  {
    id: 'champagne',
    name: 'Champagne',
    aliases: ['Champange', 'Champayn'],
    stock: 12,
    threshold: 5,
    description: 'Sparkling wine for special moments.',
    alternatives: ['Bordeaux', 'Chardonnay'],
    related: ['Chardonnay', 'Bordeaux']
  }
];

const leads = [
  {
    id: 'lead-1',
    name: 'Aisha Kapoor',
    phone: '9876543210',
    business: 'Hotel Luxe',
    request: '5 cases of Champagne',
    product: 'Champagne',
    quantity: 5,
    status: 'Contacted',
    totalOrders: 2,
    lastOrderDate: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString(),
    preferredProduct: 'Champagne',
    customerType: 'Medium',
    segment: 'Repeat',
    score: 52,
    scoreBadge: 'Warm',
    bundleSuggestion: {
      title: 'Champagne Celebration Bundle',
      items: ['Flute set', 'Champagne cooler', 'Gift packaging'],
      savings: '12% off bundle'
    },
    estimatedValue: 8500,
    followUpCount: 2,
    historySummary: 'Repeat customer. Previously ordered Bordeaux from Hotel Luxe.',
    workflowStage: 'Qualified',
    createdAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString(),
    actions: [
      { step: 'Created', label: 'Lead created', timestamp: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString() },
      { step: 'Contacted', label: 'Initial outreach completed', timestamp: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString() }
    ]
  },
  {
    id: 'lead-2',
    name: 'Marco Silva',
    phone: '9123456780',
    business: 'City Bistro',
    request: '12 cases of Bordeaux',
    product: 'Bordeaux',
    quantity: 12,
    status: 'Contacted',
    totalOrders: 1,
    lastOrderDate: new Date(Date.now() - 42 * 24 * 60 * 60 * 1000).toISOString(),
    preferredProduct: 'Bordeaux',
    customerType: 'High',
    segment: 'High Value',
    score: 96,
    scoreBadge: 'Hot',
    bundleSuggestion: {
      title: 'Bordeaux Hospitality Bundle',
      items: ['Crystal wine glasses', 'Oak decanter', 'Premium corkscrew'],
      savings: '10% off bundle'
    },
    estimatedValue: 16800,
    followUpCount: 3,
    historySummary: 'New opportunity. Strong interest in Bordeaux for a premium event.',
    workflowStage: 'Assigned',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    actions: [
      { step: 'Created', label: 'Lead created', timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString() },
      { step: 'Contacted', label: 'Sales team reached out', timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() }
    ]
  },
  {
    id: 'lead-3',
    name: 'Priya Shah',
    phone: '9012345678',
    business: 'Wine Shop Seven',
    request: '8 cases of Chardonnay',
    product: 'Chardonnay',
    quantity: 8,
    status: 'New',
    totalOrders: 1,
    lastOrderDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
    preferredProduct: 'Chardonnay',
    customerType: 'Medium',
    segment: 'New',
    score: 64,
    scoreBadge: 'Hot',
    bundleSuggestion: {
      title: 'Chardonnay Celebration Bundle',
      items: ['Stemmed wine glasses', 'Bottle stopper', 'Cheese pairing notes'],
      savings: '8% off bundle'
    },
    estimatedValue: 7600,
    followUpCount: 4,
    historySummary: 'New customer enquiry with strong interest in Chardonnay set.',
    workflowStage: 'Created',
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    actions: [{ step: 'Created', label: 'Lead created', timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString() }]
  }
];

module.exports = { products, leads };
