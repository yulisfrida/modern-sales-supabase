import { Download } from 'lucide-react';

export function ExportButton({
  onClick,
  label = 'Export Excel',
}) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-white transition hover:bg-green-700"
    >
      <Download size={18} />
      {label}
    </button>
  );
}