export default function LoadingState() {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-6">
      <div className="flex items-center gap-4">
        <div className="flex-shrink-0">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-600"></div>
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-1">
            Processing your prompt...
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            The AI is generating a response for you
          </p>
        </div>
      </div>
      <div className="mt-4 space-y-2">
        <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
          <div className="h-full bg-cyan-600 rounded-full animate-pulse" style={{ width: '60%' }}></div>
        </div>
        <div className="flex gap-2">
          <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full w-3/4 animate-pulse"></div>
          <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full w-1/4 animate-pulse"></div>
        </div>
      </div>
    </div>
  );
}
