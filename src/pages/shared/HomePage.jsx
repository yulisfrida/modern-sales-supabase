import { useAuth } from '../../contexts/AuthContext';

export function HomePage() {
  const { profile } = useAuth();

  return (
    <div className="space-y-6">
      <div className="panel p-8">
        <h1 className="text-3xl font-bold text-ink">
          Selamat Datang, {profile?.nama}
        </h1>

        <p className="mt-3 text-slate-600">
          Sistem Informasi Penjualan Modern
        </p>

        <p className="mt-2 text-slate-500">
          Anda login sebagai {profile?.role}.
        </p>
      </div>

      <div className="panel p-6">
        <h2 className="text-xl font-semibold">
          Informasi
        </h2>

        <p className="mt-2 text-slate-600">
          Semoga hari mu menyenangkan, tetap semangat bekerja
        </p>
      </div>
    </div>
  );
}