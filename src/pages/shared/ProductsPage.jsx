import { useEffect, useMemo, useState } from 'react';
import { Edit, Plus, Search, Trash2 } from 'lucide-react';
import { EmptyState } from '../../components/EmptyState';
import { supabase } from '../../lib/supabase';
import { formatCurrency } from '../../utils/format';

const initialForm = {
  nama: '',
  sku: '',
  kategori: '',
  harga: '',
  stok: '',
  aktif: true,
};

export function ProductsPage({ mode = 'karyawan' }) {
  const isAdmin = mode === 'admin';
  const [products, setProducts] = useState([]);
  const [query, setQuery] = useState('');
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const loadProducts = async () => {
    setLoading(true);
    let request = supabase.from('produk').select('*').order('created_at', { ascending: false });
    if (!isAdmin) request = request.eq('aktif', true);
    const { data } = await request;
    setProducts(data ?? []);
    setLoading(false);
  };

  useEffect(() => {
    loadProducts();
  }, [isAdmin]);

  const filteredProducts = useMemo(() => {
    const keyword = query.toLowerCase();
    return products.filter((item) =>
      [item.nama, item.sku, item.kategori].some((value) => value?.toLowerCase().includes(keyword)),
    );
  }, [products, query]);

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage('');

    const payload = {
      ...form,
      sku: form.sku.trim() || null,
      kategori: form.kategori.trim() || null,
      harga: Number(form.harga),
      stok: Number(form.stok),
    };

    const request = editingId
      ? supabase.from('produk').update(payload).eq('id', editingId)
      : supabase.from('produk').insert(payload);

    const { error } = await request;
    setSaving(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage(editingId ? 'Produk diperbarui.' : 'Produk ditambahkan.');
    resetForm();
    loadProducts();
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setForm({
      nama: item.nama,
      sku: item.sku ?? '',
      kategori: item.kategori ?? '',
      harga: item.harga,
      stok: item.stok,
      aktif: item.aktif,
    });
  };

  const handleDelete = async (id) => {
  if (!confirm('Nonaktifkan produk ini?')) return;

  const { error } = await supabase
    .from('produk')
    .update({ aktif: false })
    .eq('id', id);

  if (error) {
    setMessage(error.message);
    return;
  }

  setMessage('Produk berhasil dinonaktifkan.');
  loadProducts();
};

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="text-2xl font-bold text-ink">{isAdmin ? 'CRUD Produk' : 'Daftar Produk'}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {isAdmin ? 'Tambah, edit, dan hapus produk toko.' : 'Lihat produk aktif yang tersedia untuk dijual.'}
          </p>
        </div>
      </div>

      {isAdmin ? (
        <section className="panel p-5">
          <form className="grid gap-4 lg:grid-cols-6" onSubmit={handleSubmit}>
            <div className="space-y-2 lg:col-span-2">
              <label className="label" htmlFor="nama">
                Nama Produk
              </label>
              <input id="nama" className="input" value={form.nama} onChange={(event) => setForm({ ...form, nama: event.target.value })} required />
            </div>
            <div className="space-y-2">
              <label className="label" htmlFor="sku">
                SKU
              </label>
              <input id="sku" className="input" value={form.sku} onChange={(event) => setForm({ ...form, sku: event.target.value })} />
            </div>
            <div className="space-y-2">
              <label className="label" htmlFor="kategori">
                Kategori
              </label>
              <input id="kategori" className="input" value={form.kategori} onChange={(event) => setForm({ ...form, kategori: event.target.value })} />
            </div>
            <div className="space-y-2">
              <label className="label" htmlFor="harga">
                Harga
              </label>
              <input id="harga" type="number" min="0" className="input" value={form.harga} onChange={(event) => setForm({ ...form, harga: event.target.value })} required />
            </div>
            <div className="space-y-2">
              <label className="label" htmlFor="stok">
                Stok
              </label>
              <input id="stok" type="number" min="0" className="input" value={form.stok} onChange={(event) => setForm({ ...form, stok: event.target.value })} required />
            </div>
            <div className="flex items-end gap-3 lg:col-span-6">
              <label className="flex h-11 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700">
                <input type="checkbox" checked={form.aktif} onChange={(event) => setForm({ ...form, aktif: event.target.checked })} />
                Aktif
              </label>
              <button className="btn-primary" disabled={saving}>
                <Plus className="h-4 w-4" />
                {editingId ? 'Simpan Produk' : 'Tambah Produk'}
              </button>
              {editingId ? (
                <button type="button" className="btn-secondary" onClick={resetForm}>
                  Batal
                </button>
              ) : null}
            </div>
          </form>
          {message ? <p className="mt-4 rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-700">{message}</p> : null}
        </section>
      ) : null}

      <section className="panel overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 md:flex-row md:items-center md:justify-between">
          <h2 className="font-bold text-ink">Produk</h2>
          <div className="relative w-full md:w-80">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input className="input pl-9" placeholder="Cari produk..." value={query} onChange={(event) => setQuery(event.target.value)} />
          </div>
        </div>

        {loading ? (
          <p className="p-5 text-sm text-slate-500">Memuat produk...</p>
        ) : filteredProducts.length === 0 ? (
          <div className="p-5">
            <EmptyState title="Produk kosong" description="Belum ada produk yang sesuai." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Produk</th>
                  <th className="px-5 py-3">SKU</th>
                  <th className="px-5 py-3">Kategori</th>
                  <th className="px-5 py-3 text-right">Harga</th>
                  <th className="px-5 py-3 text-right">Stok</th>
                  <th className="px-5 py-3">Status</th>
                  {isAdmin ? <th className="px-5 py-3 text-right">Aksi</th> : null}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((item) => (
                  <tr
  key={item.id}
  className="transition hover:bg-blue-50"
>
                    <td className="px-5 py-4 font-semibold text-ink">{item.nama}</td>
                    <td className="px-5 py-4 text-slate-600">{item.sku ?? '-'}</td>
                    <td className="px-5 py-4 text-slate-600">{item.kategori ?? '-'}</td>
                    <td className="px-5 py-4 text-right font-semibold text-ink">{formatCurrency(item.harga)}</td>
                    <td className="px-5 py-4 text-right text-slate-600">{item.stok}</td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.aktif ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                        {item.aktif ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    {isAdmin ? (
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button className="btn-secondary px-2.5" onClick={() => handleEdit(item)} aria-label="Edit produk">
                            <Edit className="h-4 w-4" />
                          </button>
                          <button className="btn-danger px-2.5" onClick={() => handleDelete(item.id)} aria-label="Hapus produk">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
