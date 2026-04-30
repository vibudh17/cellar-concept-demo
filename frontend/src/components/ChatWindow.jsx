import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || process.env.REACT_APP_API_URL || 'http://localhost:4000';
const api = axios.create({ baseURL: API_URL });

const quickReplies = ['I want 10 cases of Bordeaux', 'Check stock', 'Top selling product'];
const SESSION_STORAGE_KEY = 'cellar-session-id';

const initialMessages = [
  {
    id: 1,
    role: 'bot',
    text: 'Welcome to Cellar Concept. I can help you order wine and capture leads. Try: "I want 10 cases of Bordeaux."',
    timestamp: new Date().toISOString()
  }
];

const getSessionIdFromStorage = () => {
  let sessionId = localStorage.getItem(SESSION_STORAGE_KEY);
  if (!sessionId) {
    sessionId = typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `session-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    localStorage.setItem(SESSION_STORAGE_KEY, sessionId);
  }
  return sessionId;
};

function ChatWindow({ onSaveLead, navigate }) {
  const [sessionId] = useState(getSessionIdFromStorage);
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [orderSummary, setOrderSummary] = useState(null);
  const [actions, setActions] = useState([]);

  const canSubmit = input.trim().length > 0;

  const appendMessage = (message) => {
    setMessages((prev) => [...prev, { ...message, id: prev.length + 1, timestamp: new Date().toISOString() }]);
  };

  const sendMessage = async () => {
    if (!canSubmit) return;
    const userMessage = input.trim();
    setInput('');
    appendMessage({ role: 'user', text: userMessage });
    setIsTyping(true);

    try {
      const response = await api.post('/chat', { sessionId, message: userMessage });
      const { reply, data, actions: responseActions } = response.data;
      const summary = data?.orderSummary;

      setTimeout(() => {
        appendMessage({ role: 'bot', text: reply });
        setIsTyping(false);
        setActions(Array.isArray(responseActions) ? responseActions : []);
        if (summary) {
          setOrderSummary(summary);
        }
      }, 1200);
    } catch (error) {
      console.error(error);
      setIsTyping(false);
      appendMessage({ role: 'bot', text: 'Sorry, I could not reach the assistant. Please try again.' });
    }
  };

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const response = await api.get(`/chat/session/${sessionId}`);
      const history = response.data?.session?.history;
      if (Array.isArray(history) && history.length > 0) {
        setMessages(history.map((message, index) => ({
          ...message,
          id: index + 1
        })));
      }
      } catch (error) {
        console.warn('Unable to restore session history', error);
      }
    };

    restoreSession();
  }, [sessionId]);

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  const summaryCard = useMemo(() => {
    if (!orderSummary) return null;
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-slate-500">Order Summary</p>
            <h2 className="mt-2 text-xl font-semibold text-slate-950">Confirmed request</h2>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-slate-700"
          >
            View leads
          </button>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-3xl bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-500">Product</p>
            <p className="mt-2 text-lg font-semibold text-slate-950">{orderSummary.product}</p>
          </div>
          <div className="rounded-3xl bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-500">Quantity</p>
            <p className="mt-2 text-lg font-semibold text-slate-950">{orderSummary.quantity} cases</p>
          </div>
          <div className="rounded-3xl bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-500">Discount guidance</p>
            <p className="mt-2 text-lg font-semibold text-slate-950">{orderSummary.suggestedDiscount || 'No discount guidance available'}</p>
          </div>
          <div className="sm:col-span-2 rounded-3xl bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-500">Suggested alternatives</p>
            <p className="mt-2 text-lg font-semibold text-slate-950">
              {Array.isArray(orderSummary.alternatives)
                ? orderSummary.alternatives.join(', ')
                : orderSummary.alternatives || 'N/A'}
            </p>
          </div>
          <div className="sm:col-span-2 rounded-3xl bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-500">Recommended bundle</p>
            <p className="mt-2 text-lg font-semibold text-slate-950">
              {Array.isArray(orderSummary.bundle)
                ? orderSummary.bundle.join(', ')
                : orderSummary.bundle || 'N/A'}
            </p>
          </div>
        </div>
      </div>
    );
  }, [orderSummary, navigate]);

  useEffect(() => {
    const container = document.getElementById('chat-scroll');
    if (container) container.scrollTop = container.scrollHeight;
  }, [messages, isTyping]);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 pb-10 pt-4 sm:px-6 lg:px-8">
      <section className="rounded-[2rem] border border-slate-200/80 bg-white/95 p-6 shadow-soft backdrop-blur-sm sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.32em] text-emerald-600">Sales assistant</p>
            <h2 className="mt-3 text-3xl font-semibold text-slate-950 sm:text-4xl">WhatsApp-style AI chat demo</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">Simulate customer conversations, capture leads, and review order suggestions in a polished responsive interface built for modern sales teams.</p>
          </div>
          <div className="rounded-3xl bg-emerald-50 px-5 py-4 text-sm text-slate-700 shadow-sm">
            <p className="font-semibold text-emerald-900">Quick tip</p>
            <p className="mt-2">Ask: "I want 10 cases of Bordeaux"</p>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.5fr_0.9fr]">
        <div className="overflow-hidden rounded-[2rem] shadow-soft">
          <div className="rounded-[2rem] bg-[#e5ddd5] p-4 sm:p-5">
            <div className="rounded-[2rem] bg-white/95 p-4 shadow-sm ring-1 ring-slate-200/80 sm:p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-lg font-semibold text-white shadow-md">
                    CC
                  </div>
                  <div>
                    <p className="text-base font-semibold text-slate-950">Cellar Concept</p>
                    <p className="text-sm text-slate-500">Online • Sales bot</p>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/dashboard')}
                  className="inline-flex items-center justify-center rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
                >
                  View dashboard
                </button>
              </div>
            </div>

            <div id="chat-scroll" className="mt-4 flex h-[560px] flex-col gap-3 overflow-y-auto rounded-[2rem] bg-[#f6f7f1] px-4 py-4 shadow-inner shadow-slate-900/10 sm:mt-5 sm:px-5 sm:py-5">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-message-enter`}
                >
                  <div
                    className={`max-w-[85%] rounded-[1.85rem] px-5 py-3 text-sm leading-7 shadow-sm transition-all duration-300 ease-out ${
                      message.role === 'user'
                        ? 'bg-[#DCF8C6] text-slate-950 rounded-tl-[1.85rem] rounded-bl-[1rem] rounded-br-[0.5rem] hover:shadow-lg'
                        : 'bg-white text-slate-950 rounded-tr-[1.85rem] rounded-br-[1rem] rounded-bl-[0.5rem] hover:shadow-lg'
                    }`}
                  >
                    {message.text}
                    <span className="mt-3 block text-[11px] text-slate-500">{new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex w-fit items-center gap-3 rounded-[1.75rem] bg-white px-4 py-3 shadow-sm ring-1 ring-slate-200/70 animate-typing-fade">
                  <div className="flex h-3 items-center gap-1">
                    <span className="h-2 w-2 animate-typing-dot rounded-full bg-slate-700"></span>
                    <span className="h-2 w-2 animate-typing-dot rounded-full bg-slate-700 delay-150"></span>
                    <span className="h-2 w-2 animate-typing-dot rounded-full bg-slate-700 delay-300"></span>
                  </div>
                  <p className="text-sm text-slate-600">Typing...</p>
                </div>
              )}
              {actions.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {actions.map((action, index) => (
                    <button
                      key={`${action.type}-${index}`}
                      type="button"
                      onClick={() => {
                        setInput(action.label);
                      }}
                      className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-5 rounded-[2rem] bg-white p-4 shadow-[0_15px_30px_-16px_rgba(16,185,129,0.25)] sm:p-5">
              <div className="flex items-center gap-3 rounded-[1.75rem] border border-slate-200 bg-slate-50 px-4 py-3 shadow-inner">
                <span className="text-xl">💬</span>
                <textarea
                  rows="3"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="flex-1 min-h-[4.5rem] w-full resize-none bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
                  placeholder="Type a message"
                />
              </div>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-500">Enter to send. Use the quick prompts if you want to move fast.</p>
                <button
                  onClick={sendMessage}
                  disabled={!canSubmit}
                  className="inline-flex items-center justify-center rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  Send
                </button>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {quickReplies.map((reply) => (
                  <button
                    key={reply}
                    type="button"
                    onClick={() => {
                      setInput(reply);
                    }}
                    className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    {reply}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <aside className="space-y-6 rounded-[2rem] bg-white p-6 shadow-soft sm:p-8">
          <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5">
            <p className="text-sm uppercase tracking-[0.22em] text-slate-500">Quick summary</p>
            <h3 className="mt-3 text-xl font-semibold text-slate-950">Lead capture and order simulation</h3>
            <p className="mt-3 text-sm leading-7 text-slate-600">This demo shows a guided conversation, simple backend logic, lead creation, and a follow-up dashboard for sales teams.</p>
          </div>
          <div className="space-y-4 rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🍷</span>
              <div>
                <p className="text-sm font-semibold text-slate-700">Mock products</p>
                <p className="mt-1 text-sm text-slate-600">Bordeaux, Chardonnay, Champagne</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-2xl">📊</span>
              <div>
                <p className="text-sm font-semibold text-slate-700">Dashboard fields</p>
                <p className="mt-1 text-sm text-slate-600">Name, phone, request, status, score</p>
              </div>
            </div>
          </div>
          {summaryCard}
        </aside>
      </section>
    </div>
  );
}

export default ChatWindow;
