function ExecutiveSummary({ summaryLines }) {
  return (
    <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-soft">
      <div>
        <p className="text-sm uppercase tracking-[0.32em] text-indigo-600">AI Business Summary</p>
        <h3 className="mt-3 text-xl font-semibold text-slate-950">Executive summary</h3>
      </div>
      <div className="mt-6 space-y-3">
        {summaryLines.map((line, index) => (
          <div key={index} className="rounded-3xl bg-slate-50 p-4 text-sm text-slate-700">
            {line}
          </div>
        ))}
      </div>
    </div>
  );
}

export default ExecutiveSummary;
