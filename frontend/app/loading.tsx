export default function Loading() {
  return (
    <div className="min-h-[40vh] flex items-center justify-center px-4 py-16">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-3 border-orange-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-gray-500 dark:text-slate-400">Loading...</p>
      </div>
    </div>
  );
}
