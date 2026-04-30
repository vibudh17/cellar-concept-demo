function LeadDetailModal({ lead, onClose }) {
  if (!lead) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <div className="w-full max-w-2xl rounded-[2rem] bg-white p-6 shadow-soft sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-2xl font-semibold text-slate-950">Lead details</h3>
            <p className="mt-2 text-sm text-slate-500">Review contact and order information captured from the chat.</p>
          </div>
          <button onClick={onClose} className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200">
            Close
          </button>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <div className="rounded-3xl bg-slate-50 p-5">
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Name</p>
            <p className="mt-3 text-lg font-semibold text-slate-950">{lead.name}</p>
          </div>
          <div className="rounded-3xl bg-slate-50 p-5">
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Phone</p>
            <p className="mt-3 text-lg font-semibold text-slate-950">{lead.phone}</p>
          </div>
          <div className="sm:col-span-2 rounded-3xl bg-slate-50 p-5">
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Business</p>
            <p className="mt-3 text-lg font-semibold text-slate-950">{lead.business}</p>
          </div>
          <div className="rounded-3xl bg-slate-50 p-5">
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Request</p>
            <p className="mt-3 text-lg font-semibold text-slate-950">{lead.request}</p>
          </div>
          <div className="rounded-3xl bg-slate-50 p-5">
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Status</p>
            <p className="mt-3 text-lg font-semibold text-slate-950">{lead.status}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LeadDetailModal;
