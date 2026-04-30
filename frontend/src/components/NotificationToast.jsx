function NotificationToast({ notifications, onRemove }) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
      {notifications.map((toast) => (
        <div
          key={toast.id}
          className={`w-[320px] rounded-3xl border border-slate-200 bg-white p-4 shadow-xl transition duration-300 ${
            toast.type === 'success'
              ? 'ring-2 ring-emerald-200'
              : toast.type === 'warning'
              ? 'ring-2 ring-amber-200'
              : 'ring-2 ring-slate-200'
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-slate-900">{toast.title}</p>
              <p className="mt-1 text-sm text-slate-600">{toast.message}</p>
            </div>
            <button onClick={() => onRemove(toast.id)} className="text-slate-400 transition hover:text-slate-600">
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default NotificationToast;
