# Modern Sales Supabase

Aplikasi web penjualan modern menggunakan React, Vite, Tailwind CSS, React Router, Supabase Auth, dan Supabase PostgreSQL.

## Fitur

- Login dengan Supabase Auth.
- Role `admin` dan `karyawan`.
- Admin:
  - Dashboard ringkasan.
  - CRUD produk.
  - Kelola profil karyawan dan role.
  - Melihat seluruh transaksi beserta detail item.
- Karyawan:
  - Dashboard ringkasan penjualan pribadi.
  - Melihat produk aktif.
  - Input transaksi penjualan multi item.
- UI modern, responsif, dan siap deploy ke Vercel.

## Struktur Project

```text
.
├── src
│   ├── components
│   ├── contexts
│   ├── lib
│   ├── pages
│   │   ├── admin
│   │   ├── karyawan
│   │   └── shared
│   ├── routes
│   ├── styles
│   └── utils
├── supabase
│   └── schema.sql
├── .env.example
├── vercel.json
├── package.json
└── README.md
```

## Setup Lokal

1. Install dependency.

```bash
npm install
```

2. Salin file environment.

```bash
cp .env.example .env
```

3. Isi variabel Supabase.

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

4. Jalankan aplikasi.

```bash
npm run dev
```

## Setup Supabase

1. Buat project baru di Supabase.
2. Buka menu SQL Editor.
3. Jalankan isi file `supabase/schema.sql`.
4. Buka Authentication, lalu buat user admin pertama.
5. Setelah user dibuat, buka Table Editor `profiles` dan ubah role user tersebut menjadi `admin`.
6. Buat user karyawan lewat Authentication. Profilnya otomatis dibuat oleh trigger `handle_new_user`.

Catatan: halaman admin dapat menambahkan karyawan menggunakan Supabase Auth `signUp`. Pastikan email signup aktif di Supabase Authentication. Jika email confirmation aktif, karyawan perlu konfirmasi email sebelum dapat login.

## Alur Role

- Setelah login, aplikasi membaca tabel `profiles`.
- User `admin` diarahkan ke `/admin`.
- User `karyawan` diarahkan ke `/karyawan`.
- Route dilindungi oleh guard role sehingga halaman admin tidak dapat diakses karyawan.

## Database

Tabel utama:

- `profiles`: profil pengguna dan role.
- `produk`: data produk, harga, stok, dan status aktif.
- `penjualan`: transaksi header.
- `detail_penjualan`: item per transaksi.

Row Level Security sudah disiapkan:

- Admin dapat melihat semua data dan mengelola produk/profil.
- Karyawan dapat melihat produk, membuat transaksi sendiri, dan melihat transaksinya sendiri.

## Deploy ke Vercel

1. Push project ke repository Git.
2. Import repository di Vercel.
3. Tambahkan environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Gunakan konfigurasi default:
   - Framework Preset: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. Deploy.

File `vercel.json` sudah menyiapkan rewrite ke `index.html` agar React Router berjalan saat refresh halaman.

## Script

```bash
npm run dev
npm run build
npm run preview
npm run lint
```

## Catatan Pengembangan

- Transaksi dibuat dari halaman karyawan dan detail item tersimpan di `detail_penjualan`.
- Transaksi dan pemotongan stok diproses melalui PostgreSQL function `create_penjualan` agar validasi stok, insert header, insert detail, dan update stok berjalan atomik di database.
