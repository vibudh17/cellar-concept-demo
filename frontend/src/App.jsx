import { useEffect, useMemo, useState } from 'react';
import { NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import axios from 'axios';
import ChatWindow from './components/ChatWindow';
import LeadDashboard from './components/LeadDashboard';
import LeadDetailModal from './components/LeadDetailModal';
import NotificationToast from './components/NotificationToast';

const API_URL = import.meta.env.VITE_API_URL || process.env.REACT_APP_API_URL || 'http://localhost:4000';
const api = axios.create({ baseURL: API_URL });

function App() {
  const [leads, setLeads] = useState([]);
  const [selectedLead, setSelectedLead] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [analytics, setAnalytics] = useState({ summaryLines: [], monthlyRevenue: 0, expectedConversionValue: 0, inactiveCustomersCount: 0 });
  const [activityFeed, setActivityFeed] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [globalSearch, setGlobalSearch] = useState('');
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();

  const navClass = (isActive) =>
    `rounded-full px-4 py-2 text-sm font-medium transition ${
      isActive ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
    }`;

  const createNotification = (title, message, type = 'success') => {
    const id = `toast-${Date.now()}`;
    setNotifications((prev) => [{ id, title, message, type }, ...prev]);
    setTimeout(() => setNotifications((prev) => prev.filter((toast) => toast.id !== id)), 4500);
  };

  useEffect(() => {
    fetchLeads();
    fetchInsights();
    fetchActivity();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      fetchActivity();
      fetchInsights();
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  const fetchLeads = async () => {
    try {
      const response = await api.get('/lead');
      setLeads(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchInsights = async () => {
    try {
      const response = await api.get('/insights');
      setAnalytics(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchActivity = async () => {
    try {
      const response = await api.get('/activity');
      setActivityFeed(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSaveLead = async (leadData) => {
    try {
      const response = await api.post('/lead', leadData);
      setLeads((prev) => [response.data, ...prev]);
      createNotification('Lead captured', 'The new lead was added to the pipeline.');
      setStatusMessage('Lead saved successfully.');
      setTimeout(() => setStatusMessage(''), 3000);
      return response.data;
    } catch (error) {
      console.error(error);
      setStatusMessage('Unable to save lead.');
      setTimeout(() => setStatusMessage(''), 3000);
    }
  };

  const handleStatusUpdate = async (leadId, status) => {
    try {
      const response = await api.put(`/lead/${leadId}`, { status });
      setLeads((prev) => prev.map((item) => (item.id === leadId ? response.data : item)));
      createNotification('Status updated', `Lead status updated to ${status}.`, 'warning');
    } catch (error) {
      console.error(error);
    }
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    if (!searchInput.trim()) return;
    setGlobalSearch(searchInput.trim());
    createNotification('Search command', `Running search for “${searchInput.trim()}”.`);
    setSearchInput('');
  };

  const topHotLead = useMemo(() => leads.find((lead) => lead.scoreBadge === 'Hot'), [leads]);

  return (
    <div className="min-h-screen bg-slate-950/5 text-slate-950">
      <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-white/95 backdrop-blur-md shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <p className="text-sm uppercase tracking-[0.32em] text-emerald-600">Cellar Concept</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">AI Sales Intelligence Platform</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Enterprise-grade decision support, revenue forecasting, and lead automation for wine distribution teams.</p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <form onSubmit={handleSearchSubmit} className="flex w-full max-w-md items-center gap-2 rounded-full border border-slate-300 bg-white px-3 py-2 shadow-sm sm:w-auto">
              <input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                className="w-full bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400"
                placeholder="Search leads, products, orders"
              />
              <button type="submit" className="rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500">
                Search
              </button>
            </form>
            <nav className="flex flex-wrap gap-3">
              <NavLink to="/" className={({ isActive }) => navClass(isActive)}>
                Chat
              </NavLink>
              <NavLink to="/dashboard" className={({ isActive }) => navClass(isActive)}>
                Dashboard
              </NavLink>
            </nav>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {statusMessage && (
          <div className="mb-6 rounded-3xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900 shadow-soft">
            {statusMessage}
          </div>
        )}

        <Routes>
          <Route path="/" element={<ChatWindow onSaveLead={handleSaveLead} navigate={navigate} />} />
          <Route
            path="/dashboard"
            element={
              <LeadDashboard
                leads={leads}
                onRefresh={() => {
                  fetchLeads();
                  fetchInsights();
                }}
                onSelectLead={setSelectedLead}
                onUpdateStatus={handleStatusUpdate}
                analytics={analytics}
                activityFeed={activityFeed}
                globalSearch={globalSearch}
                topHotLead={topHotLead}
              />
            }
          />
        </Routes>
      </main>

      {selectedLead && <LeadDetailModal lead={selectedLead} onClose={() => setSelectedLead(null)} />}

      <NotificationToast notifications={notifications} onRemove={(id) => setNotifications((prev) => prev.filter((item) => item.id !== id))} />
    </div>
  );
}

export default App;
