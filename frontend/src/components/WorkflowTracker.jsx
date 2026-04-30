function WorkflowTracker({ stage }) {
  const steps = ['Created', 'Qualified', 'Assigned', 'Closed'];
  return (
    <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-soft">
      <p className="text-sm uppercase tracking-[0.32em] text-indigo-600">Workflow progress</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {steps.map((step) => {
          const isActive = steps.indexOf(step) <= steps.indexOf(stage);
          return (
            <div key={step} className={`rounded-3xl p-4 ${isActive ? 'bg-emerald-50 border border-emerald-200 text-emerald-900' : 'bg-slate-50 border border-slate-200 text-slate-600'}`}>
              <p className="text-sm font-semibold">{step}</p>
              <p className="mt-2 text-xs uppercase tracking-[0.22em] text-slate-500">{isActive ? 'Completed' : 'Pending'}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default WorkflowTracker;
