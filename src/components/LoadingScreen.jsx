export function LoadingScreen() {
  return (
    <div className="grid min-h-screen place-items-center bg-surface px-6">
      <div className="text-center">
        <div className="mx-auto h-11 w-11 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" />
        <p className="mt-4 text-sm font-medium text-slate-600">Memuat aplikasi...</p>
      </div>
    </div>
  );
}
