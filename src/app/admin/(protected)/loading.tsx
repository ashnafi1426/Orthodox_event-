export default function AdminProtectedLoading() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
        <div className="h-7 w-56 rounded-lg bg-slate-200/80 dark:bg-slate-700" />
        <div className="mt-2.5 h-4 w-96 max-w-full rounded-md bg-slate-100 dark:bg-slate-700/60" />
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="h-10 rounded-xl bg-slate-100 dark:bg-slate-700/60" />
          <div className="h-10 rounded-xl bg-slate-100 dark:bg-slate-700/60" />
          <div className="h-32 rounded-xl bg-slate-100 sm:col-span-2 dark:bg-slate-700/60" />
          <div className="h-10 rounded-xl bg-slate-100 dark:bg-slate-700/60" />
          <div className="h-10 rounded-xl bg-slate-100 dark:bg-slate-700/60" />
        </div>
      </div>
    </div>
  );
}
