function ActivityFeed({ events }) {
  return (
    <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-soft">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.32em] text-indigo-600">Activity feed</p>
          <h3 className="mt-3 text-xl font-semibold text-slate-950">Real-time sales motion</h3>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">Live</span>
      </div>
      <div className="mt-6 space-y-4">
        {events.map((event) => (
          <div key={event.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-slate-950">{event.title}</p>
                <p className="mt-1 text-sm text-slate-600">{event.detail}</p>
              </div>
              <p className="text-xs uppercase tracking-[0.28em] text-slate-500">{event.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ActivityFeed;
