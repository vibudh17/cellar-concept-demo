function SalesAssistantPanel({ suggestion }) {
  if (!suggestion) {
    return (
      <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-soft">
        <p className="text-sm uppercase tracking-[0.32em] text-indigo-600">Sales assistant</p>
        <h3 className="mt-3 text-xl font-semibold text-slate-950">AI sales guidance</h3>
        <p className="mt-4 text-sm text-slate-600">Select a lead to see recommended next actions, product pitches, and follow-up copy.</p>
      </div>
    );
  }

  return (
    <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-soft">
      <p className="text-sm uppercase tracking-[0.32em] text-indigo-600">Sales assistant</p>
      <h3 className="mt-3 text-xl font-semibold text-slate-950">What to do next</h3>
      <div className="mt-6 space-y-4">
        <div className="rounded-3xl bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-700">Recommended discount</p>
          <p className="mt-2 text-slate-900">{suggestion.discount}</p>
        </div>
        <div className="rounded-3xl bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-700">Suggested bundle</p>
          <p className="mt-2 text-slate-900">{suggestion.bundle}</p>
        </div>
        <div className="rounded-3xl bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-700">Best product to pitch</p>
          <p className="mt-2 text-slate-900">{suggestion.bestProductPitch}</p>
        </div>
        <div className="rounded-3xl bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-700">Next action</p>
          <p className="mt-2 text-slate-900">{suggestion.nextAction}</p>
        </div>
      </div>
    </div>
  );
}

export default SalesAssistantPanel;
