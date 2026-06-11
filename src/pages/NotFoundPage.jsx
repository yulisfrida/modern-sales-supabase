import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="grid min-h-screen place-items-center bg-surface px-6">
      <div className="text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">404</p>
        <h1 className="mt-2 text-3xl font-bold text-ink">Halaman tidak ditemukan</h1>
        <p className="mt-3 text-slate-500">Alamat yang dibuka tidak tersedia di aplikasi ini.</p>
        <Link className="btn-primary mt-6" to="/login">
          Kembali
        </Link>
      </div>
    </div>
  );
}
