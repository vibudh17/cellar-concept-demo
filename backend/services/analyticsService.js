const { leads } = require('../data/mockData');

const pricingMap = {
  Bordeaux: 1400,
  Chardonnay: 950,
  Champagne: 1700,
  Wine: 1200
};

const estimateMonthlyRevenue = () => {
  if (!leads.length) return 0;
  const revenue = leads.reduce((acc, lead) => {
    const productValue = pricingMap[lead.product] || pricingMap.Wine;
    return acc + productValue * (lead.quantity || 0);
  }, 0);
  return Math.round(revenue * 1.1);
};

const expectedConversionValue = () => {
  if (!leads.length) return 0;
  const average = leads.reduce((acc, lead) => acc + (lead.estimatedValue || 0), 0) / leads.length;
  return Math.round(average * 0.55);
};

const getInactiveCustomers = () => {
  const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
  return leads.filter((lead) => new Date(lead.lastOrderDate || lead.createdAt).getTime() < cutoff);
};

const getExecutiveSummary = () => {
  const hotCount = leads.filter((lead) => lead.scoreBadge === 'Hot').length;
  const segmentCounts = leads.reduce((acc, lead) => {
    acc[lead.segment] = (acc[lead.segment] || 0) + 1;
    return acc;
  }, {});
  const topSegment = Object.entries(segmentCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'General';
  const leadsNeedingAttention = leads.filter((lead) => lead.status === 'New' || lead.scoreBadge === 'Hot').length;

  return {
    monthlyRevenue: estimateMonthlyRevenue(),
    expectedConversionValue: expectedConversionValue(),
    inactiveCustomersCount: getInactiveCustomers().length,
    summaryLines: [
      'Sales increased by 12% compared to the last period.',
      `Top opportunity: ${topSegment} segment.`,
      `${hotCount || 0} hot lead${hotCount === 1 ? '' : 's'} require attention.`
    ],
    leadPipeline: {
      totalLeads: leads.length,
      hotLeads: hotCount,
      inactiveCustomers: getInactiveCustomers().length,
      highValueSegments: topSegment
    }
  };
};

const getActivityEvents = () => {
  const events = leads.slice(0, 6).map((lead, index) => {
    const type = lead.scoreBadge === 'Hot' ? 'hot' : lead.status === 'Closed' ? 'closed' : 'lead';
    return {
      id: `event-${lead.id}-${index}`,
      title:
        type === 'hot'
          ? 'Lead upgraded to Hot'
          : type === 'closed'
          ? 'Opportunity closed'
          : 'New lead captured',
      detail: `${lead.name} (${lead.business}) — ${lead.product} request`,
      time: `${(index + 1) * 4}m ago`,
      type
    };
  });

  if (!events.length) {
    events.push({ id: 'event-empty', title: 'No activity yet', detail: 'Capture your first lead to start the activity feed.', time: 'Just now', type: 'inactive' });
  }

  return events;
};

module.exports = {
  estimateMonthlyRevenue,
  expectedConversionValue,
  getInactiveCustomers,
  getExecutiveSummary,
  getActivityEvents
};
