export const productCatalog = [
  {
    id: 'bordeaux',
    name: 'Bordeaux',
    stock: 8,
    threshold: 5,
    description: 'Classic red with structured tannins.',
    alternatives: ['Chardonnay', 'Champagne'],
    related: ['Champagne', 'Chardonnay']
  },
  {
    id: 'chardonnay',
    name: 'Chardonnay',
    stock: 15,
    threshold: 5,
    description: 'Buttery, bright white wine.',
    alternatives: ['Bordeaux', 'Champagne'],
    related: ['Bordeaux', 'Champagne']
  },
  {
    id: 'champagne',
    name: 'Champagne',
    stock: 12,
    threshold: 5,
    description: 'Sparkling wine for special moments.',
    alternatives: ['Bordeaux', 'Chardonnay'],
    related: ['Chardonnay', 'Bordeaux']
  }
];
