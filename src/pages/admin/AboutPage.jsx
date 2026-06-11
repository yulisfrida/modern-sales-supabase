import { BarChart3, CheckCircle2, Database, ShieldCheck, Smartphone, Users } from 'lucide-react';
import { useState } from 'react';

const features = [
  {
    title: 'Manajemen Penjualan',
    description: 'Memantau transaksi, produk, dan aktivitas toko dari satu dashboard admin.',
    icon: BarChart3,
  },
  {
    title: 'Akses Berbasis Role',
    description: 'Admin dan karyawan memiliki akses berbeda sesuai tanggung jawab operasional.',
    icon: ShieldCheck,
  },
  {
    title: 'Data Terpusat',
    description: 'Menggunakan Supabase PostgreSQL agar data tersimpan rapi dan mudah dikembangkan.',
    icon: Database,
  },
  {
    title: 'Responsif',
    description: 'Tampilan nyaman digunakan di laptop, tablet, maupun perangkat mobile.',
    icon: Smartphone,
  },
];

const values = ['YULIS FRIDA', 'FRISILIA MAMAHIT', 'ALVINO SAMAR' ];

export function AboutPage() {
  const [imageError, setImageError] = useState(false);
  const aboutPhoto = '/images/tentang-kami.jpg';

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="grid gap-6 p-6 lg:grid-cols-[1.2fr_0.8fr] lg:p-8">
          <div>
            <p className="text-sm font-semibold uppercase text-brand-600">Tentang Kami</p>
            <h1 className="mt-3 text-3xl font-bold leading-tight text-ink md:text-4xl">
              Modern Sales membantu operasional toko berjalan lebih rapi.
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
              Aplikasi ini dibuat sebagai sistem kasir dan manajemen penjualan berbasis web untuk membantu admin
              mengelola produk, karyawan, transaksi, dan laporan penjualan secara praktis.
            </p>
          </div>

          <div className="overflow-hidden rounded-lg bg-ink text-white">
            {!imageError ? (
              <img
                src={aboutPhoto}
                alt="Tim Modern Sales melayani transaksi penjualan"
                className="h-64 w-full object-cover"
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="grid h-64 place-items-center bg-slate-900 px-6 text-center">
                <div>
                  <Users className="mx-auto h-12 w-12 text-white/70" />
                  <p className="mt-3 text-sm font-semibold text-white">Foto Tentang Kami</p>
                  <p className="mt-1 text-xs text-white/60">Simpan foto di public/images/tentang-kami.jpg</p>
                </div>
              </div>
            )}
            <div className="p-5">
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-lg bg-white text-ink">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-bold">Modern Sales</p>
                  <p className="text-sm text-white/65">Versi v1.0 </p>
                  <p className="text-sm text-white/65">Teknologi React + Supabase </p> 
                </div>
              </div>
              <div className="mt-6 grid gap-3">
                {values.map((value) => (
                  <div key={value} className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-accent-500" />
                    {value}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {features.map((feature) => (
          <article key={feature.title} className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="grid h-11 w-11 place-items-center rounded-lg bg-brand-50 text-brand-600">
              <feature.icon className="h-5 w-5" />
            </div>
            <h2 className="mt-4 font-bold text-ink">{feature.title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">{feature.description}</p>
          </article>
        ))}
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="text-xl font-bold text-ink">Tujuan Aplikasi</h2>
        <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-600">
          Modern Sales dirancang untuk mempermudah proses penjualan harian, mengurangi pencatatan manual, dan
          menyediakan data transaksi yang dapat dipantau oleh admin. Struktur project dibuat rapi agar fitur baru
          seperti laporan, export data, stok masuk, dan cetak struk dapat ditambahkan dengan mudah.
        </p>
      </section>
    </div>
  );
}
