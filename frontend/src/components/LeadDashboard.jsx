import { useMemo, useState } from 'react';
import ActivityFeed from './ActivityFeed';
import ExecutiveSummary from './ExecutiveSummary';
import SalesAssistantPanel from './SalesAssistantPanel';
import KpiCard from './KpiCard';

const statusColors = {
  New: 'bg-emerald-100 text-emerald-800',
  Contacted: 'bg-amber-100 text-amber-800',
  Closed: 'bg-slate-100 text-slate-700'
};

const statusButtons = ['All', 'New', 'Contacted', 'Closed'];

function LeadDashboard({ leads, onRefresh, onSelectLead, onUpdateStatus, analytics = {}, activityFeed = [], globalSearch = '', topHotLead }) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [query, setQuery] = useState('');

  const counts = useMemo(
    () => ({
      New: leads.filter((lead) => lead.status === 'New').length,
      Contacted: leads.filter((lead) => lead.status === 'Contacted').length,
      Closed: leads.filter((lead) => lead.status === 'Closed').length
    }),
    [leads]
  );

  const filteredLeads = useMemo(() => {
    const search = (globalSearch || query).trim().toLowerCase();
    return leads.filter((lead) => {
      const matchesStatus = statusFilter === 'All' || lead.status === statusFilter;
      const matchesQuery =
        !search ||
        lead.name.toLowerCase().includes(search) ||
        lead.business.toLowerCase().includes(search) ||
        lead.request.toLowerCase().includes(search) ||
        lead.product.toLowerCase().includes(search) ||
        lead.segment.toLowerCase().includes(search) ||
        (search.includes('hot') && lead.scoreBadge === 'Hot');
      return matchesStatus && matchesQuery;
    });
  }, [leads, statusFilter, query, globalSearch]);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 pb-10 pt-4 sm:px-6 lg:px-8">
      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.9fr]">
        <div className="rounded-[2rem] bg-white p-6 shadow-soft sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.32em] text-indigo-600">Admin dashboard</p>
              <h2 className="mt-3 text-3xl font-semibold text-slate-950">Lead performance</h2>
            </div>
            <button
              onClick={onRefresh}
              className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              <span>⟳</span>
              Refresh leads
            </button>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <KpiCard title="New leads" value={counts.New} description="Recent inbound requests" icon="🧭" />
            <KpiCard title="Contacted" value={counts.Contacted} description="Active outreach" icon="📞" />
            <KpiCard title="Closed deals" value={counts.Closed} description="Converted opportunities" icon="✅" />
          </div>
        </div>

        <div className="space-y-6">
          <ExecutiveSummary summaryLines={analytics.summaryLines || []} />
          <div className="rounded-[2rem] bg-gradient-to-br from-emerald-600 via-emerald-500 to-slate-950 p-6 text-white shadow-soft sm:p-8">
            <p className="text-sm uppercase tracking-[0.32em] text-emerald-200">Revenue projection</p>
            <h3 className="mt-4 text-2xl font-semibold">Financial KPIs</h3>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-[1.75rem] bg-white/10 p-5">
                <p className="text-sm text-emerald-100">Est. monthly revenue</p>
                <p className="mt-3 text-3xl font-semibold text-white">₹{analytics.monthlyRevenue || 0}</p>
              </div>
              <div className="rounded-[1.75rem] bg-white/10 p-5">
                <p className="text-sm text-emerald-100">Expected conversion</p>
                <p className="mt-3 text-3xl font-semibold text-white">₹{analytics.expectedConversionValue || 0}</p>
              </div>
            </div>
            <div className="mt-6 rounded-[1.75rem] bg-white/10 p-5 text-sm text-emerald-100">
              {analytics.inactiveCustomersCount > 0
                ? `${analytics.inactiveCustomersCount} customers inactive for 30+ days. Prioritize re-engagement.`
                : 'All customers are actively engaged.'}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-[2rem] bg-white p-6 shadow-soft sm:p-8">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-950">Lead queue</h3>
            <p className="mt-2 text-sm text-slate-600">Search and filter leads with enterprise commands or by status.</p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by name, business, request"
              className="w-full rounded-full border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 sm:w-[320px]"
            />
            <div className="flex flex-wrap gap-2">
              {statusButtons.map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                    statusFilter === status
                      ? 'bg-slate-950 text-white shadow-lg'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-5">
          {filteredLeads.length === 0 ? (
            <div className="rounded-[2rem] bg-slate-50 p-8 text-center text-slate-600 shadow-soft">
              No leads match the current filter. Try clearing the search or choosing a different status.
            </div>
          ) : (
            filteredLeads.map((lead) => (
              <div key={lead.id} className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <button type="button" onClick={() => onSelectLead(lead)} className="text-xl font-semibold text-slate-950 transition hover:text-indigo-600">
                      {lead.name}
                    </button>
                    <p className="mt-2 text-sm text-slate-500">{lead.business}</p>
                    <p className="mt-3 text-sm text-slate-600">{lead.request}</p>
                    <div className="mt-4 flex flex-wrap gap-2 text-xs">
                      <span className="rounded-full bg-slate-100 px-3 py-1 font-semibold text-slate-700">{lead.segment || 'New'}</span>
                      <span className="rounded-full bg-emerald-100 px-3 py-1 font-semibold text-emerald-800">{lead.customerType || 'Low'} value</span>
                      <span className="rounded-full bg-slate-100 px-3 py-1 font-semibold text-slate-700">Score {lead.score ?? 0}</span>
                    </div>
                  </div>
                  <span className={`rounded-full px-3 py-1.5 text-sm font-semibold ${statusColors[lead.status] || 'bg-slate-100 text-slate-700'}`}>
                    {lead.status}
                  </span>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-3xl bg-slate-50 px-4 py-4 text-sm text-slate-600">
                    <p className="font-medium text-slate-700">Product</p>
                    <p>{lead.product}</p>
                  </div>
                  <div className="rounded-3xl bg-slate-50 px-4 py-4 text-sm text-slate-600">
                    <p className="font-medium text-slate-700">Quantity</p>
                    <p>{lead.quantity} cases</p>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-3xl bg-slate-50 px-4 py-4 text-sm text-slate-600">
                    <p className="font-medium text-slate-700">Preferred</p>
                    <p>{lead.preferredProduct || 'N/A'}</p>
                  </div>
                  <div className="rounded-3xl bg-slate-50 px-4 py-4 text-sm text-slate-600">
                    <p className="font-medium text-slate-700">Last order</p>
                    <p>{new Date(lead.lastOrderDate || lead.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="rounded-3xl bg-slate-50 px-4 py-4 text-sm text-slate-600">
                    <p className="font-medium text-slate-700">Lead score</p>
                    <p>{lead.score ?? 0}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="space-y-5">
          <SalesAssistantPanel
            suggestion={
              topHotLead
                ? {
                    discount: topHotLead?.scoreBadge === 'Hot' ? '15% discount on 12+ cases' : '7% introductory discount',
                    bundle: topHotLead?.bundleSuggestion?.title || 'Signature bundle',
                    nextAction: topHotLead?.scoreBadge === 'Hot' ? 'Call immediately and secure the order.' : 'Follow up gently with availability details.',
                    bestProductPitch: topHotLead?.preferredProduct || topHotLead?.product || 'Bordeaux'
                  }
                : null
            }
          />
          <ActivityFeed events={activityFeed} />
        </div>
      </div>
    </div>
  );
}

export default LeadDashboard;
