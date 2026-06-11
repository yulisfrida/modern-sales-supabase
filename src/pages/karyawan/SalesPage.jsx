import { useEffect, useMemo, useState, useRef } from 'react';
import { Minus, Plus, ReceiptText, Save, Trash2, Search } from 'lucide-react';
import { EmptyState } from '../../components/EmptyState';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { formatCurrency } from '../../utils/format';

export function SalesPage() {
  const { user, profile } = useAuth();
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [catatan, setCatatan] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [lastInvoice, setLastInvoice] = useState(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const searchRef = useRef(null);

  const total = useMemo(() => cart.reduce((sum, item) => sum + item.qty * item.harga, 0), [cart]);
  const filteredProducts = useMemo(() => {
  const keyword = searchTerm.trim().toLowerCase();

  if (!keyword) return products;

  return products.filter((product) =>
    [
      product.nama,
      product.kategori,
      product.sku,
      product.kode_produk,
      product.barcode,
    ]
      .filter(Boolean)
      .some((value) =>
        String(value).toLowerCase().includes(keyword)
      )
  );
}, [products, searchTerm]);

  const loadProducts = async () => {
    const { data } = await supabase
      .from('produk')
      .select('*')
      .eq('aktif', true)
      .gt('stok', 0)
      .order('nama', { ascending: true });
    setProducts(data ?? []);
  };

  useEffect(() => {
  loadProducts();
}, []);

useEffect(() => {
  searchRef.current?.focus();
}, []);

  const addToCart = (product) => {
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);
      if (existing) {
        return current.map((item) =>
          item.id === product.id ? { ...item, qty: Math.min(item.qty + 1, product.stok) } : item,
        );
      }
      return [...current, { id: product.id, nama: product.nama, harga: Number(product.harga), stok: product.stok, qty: 1 }];
    });
  };

  const updateQty = (id, qty) => {
    setCart((current) =>
      current
        .map((item) => (item.id === id ? { ...item, qty: Math.max(1, Math.min(Number(qty), item.stok)) } : item))
        .filter((item) => item.qty > 0),
    );
  };

  const removeItem = (id) => {
    setCart((current) => current.filter((item) => item.id !== id));
  };

  const saveTransaction = async () => {
    if (cart.length === 0) {
      setMessage('Tambahkan minimal satu produk.');
      return;
    }

    setSaving(true);
    setMessage('');
    const invoice = `INV-${Date.now()}`;

    const { error } = await supabase.rpc('create_penjualan', {
      p_nomor_invoice: invoice,
      p_catatan: catatan,
      p_items: cart.map((item) => ({
        produk_id: item.id,
        qty: item.qty,
      })),
    });

    if (error) {
      setSaving(false);
      setMessage(error.message);
      return;
    }

    setLastInvoice({
  invoice,
  items: [...cart],
  total,
  catatan,
  namaKaryawan: profile?.nama || 'Karyawan',
});

setShowReceipt(true);

setCart([]);
setCatatan('');
setSaving(false);
setMessage(`Transaksi ${invoice} berhasil disimpan.`);

loadProducts();
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
      <section className="space-y-4">
        <div>
  <h1 className="text-2xl font-bold text-ink">
    Input Transaksi Penjualan
  </h1>

  <p className="mt-1 text-sm text-slate-500">
    Pilih produk, atur jumlah, lalu simpan transaksi.
  </p>

  <div className="relative mt-4 max-w-md">
    <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />

    <input
      ref={searchRef}
      type="text"
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
      placeholder="Cari produk berdasarkan nama, SKU, atau barcode..."
      className="input w-full pl-10"
    />
  </div>
</div>

        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {filteredProducts.length === 0 ? (
            <div className="md:col-span-2 2xl:col-span-3">
              <EmptyState title="Produk tidak tersedia" description="Produk aktif dengan stok tersedia akan muncul di sini." />
            </div>
          ) : (
            filteredProducts.map((product) => (
              <article key={product.id} className="panel p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-bold text-ink">{product.nama}</h2>
                    <p className="mt-1 text-sm text-slate-500">{product.kategori ?? 'Tanpa kategori'}</p>
                  </div>
                  <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">
                    Stok {product.stok}
                  </span>
                </div>
                <p className="mt-4 text-xl font-bold text-ink">{formatCurrency(product.harga)}</p>
                <button className="btn-primary mt-4 w-full" onClick={() => addToCart(product)}>
                  <Plus className="h-4 w-4" />
                  Tambah
                </button>
              </article>
            ))
          )}
        </div>
      </section>

      <aside className="panel h-fit overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="flex items-center gap-2 font-bold text-ink">
            <ReceiptText className="h-5 w-5 text-brand-600" />
            Keranjang
          </h2>
        </div>
        <div className="space-y-4 p-5">
          {cart.length === 0 ? (
            <EmptyState title="Keranjang kosong" description="Tambahkan produk dari daftar di samping." />
          ) : (
            <div className="space-y-3">
              {cart.map((item) => (
                <div key={item.id} className="rounded-lg border border-slate-200 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-ink">{item.nama}</p>
                      <p className="text-sm text-slate-500">{formatCurrency(item.harga)}</p>
                    </div>
                    <button className="btn-danger px-2.5 py-2" onClick={() => removeItem(item.id)} aria-label="Hapus item">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <div className="flex items-center rounded-lg border border-slate-200">
                      <button className="px-3 py-2" onClick={() => updateQty(item.id, item.qty - 1)} aria-label="Kurangi jumlah">
                        <Minus className="h-4 w-4" />
                      </button>
                      <input
                        className="h-10 w-14 border-x border-slate-200 text-center text-sm outline-none"
                        type="number"
                        min="1"
                        max={item.stok}
                        value={item.qty}
                        onChange={(event) => updateQty(item.id, event.target.value)}
                      />
                      <button className="px-3 py-2" onClick={() => updateQty(item.id, item.qty + 1)} aria-label="Tambah jumlah">
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="font-bold text-ink">{formatCurrency(item.qty * item.harga)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2">
            <label className="label" htmlFor="catatan">
              Catatan
            </label>
            <textarea
              id="catatan"
              className="input min-h-24 resize-none"
              value={catatan}
              onChange={(event) => setCatatan(event.target.value)}
              placeholder="Opsional"
            />
          </div>

          <div className="rounded-lg bg-slate-50 p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">Total</p>
              <p className="text-2xl font-bold text-ink">{formatCurrency(total)}</p>
            </div>
          </div>

          {message ? <p className="rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-700">{message}</p> : null}

          <button className="btn-primary w-full" onClick={saveTransaction} disabled={saving}>
            <Save className="h-4 w-4" />
            {saving ? 'Menyimpan...' : 'Simpan Transaksi'}
          </button>
        </div>
                {showReceipt && lastInvoice && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
            onClick={() => setShowReceipt(false)}
          >
            <div
              className="print-receipt bg-white rounded-xl p-6 w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-xl font-bold mb-4">
                Struk Penjualan
              </h2>

              <p>
                <strong>Invoice:</strong> {lastInvoice.invoice}
                </p>
              <p> 
                <strong>Karyawan:</strong> {lastInvoice.namaKaryawan}
              </p>
              

              <hr className="my-3" />

              {lastInvoice.items.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between text-sm mb-2"
                >
                  <span>
                    {item.nama} x {item.qty}
                  </span>

                  <span>
                    {formatCurrency(item.qty * item.harga)}
                  </span>
                </div>
              ))}

              <hr className="my-3" />

              <div className="flex justify-between font-bold">
                <span>Total</span>
                <span>{formatCurrency(lastInvoice.total)}</span>
              </div>

              <div className="mt-6 flex gap-2 print-hidden">
                <button
                  className="btn-primary flex-1"
                  onClick={() => window.print()}
                >
                  Cetak Struk
                </button>

                <button
                  className="btn-secondary flex-1"
                  onClick={() => setShowReceipt(false)}
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}
      </aside>
    </div>
  );

}
