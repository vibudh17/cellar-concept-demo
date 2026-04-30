function KpiCard({ title, value, description, icon, accentClass }) {
  return (
    <div className={`rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-soft ${accentClass || ''}`}>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">{title}</p>
          <p className="mt-3 text-3xl font-semibold text-slate-950">{value}</p>
        </div>
        <div className="text-3xl">{icon}</div>
      </div>
      <p className="mt-4 text-sm text-slate-600">{description}</p>
    </div>
  );
}

export default KpiCard;
