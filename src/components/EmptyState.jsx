import { PackageOpen } from 'lucide-react';

export function EmptyState({ title = 'Belum ada data', description = 'Data akan muncul di sini.' }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center">
      <PackageOpen className="h-10 w-10 text-slate-400" />
      <h3 className="mt-3 text-base font-semibold text-slate-800">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-slate-500">{description}</p>
    </div>
  );
}
