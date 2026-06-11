import { useEffect, useState } from 'react';
import { ArrowDownCircle, ArrowUpCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';

export function InventoryPage() {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [qty, setQty] = useState('');
  const [note, setNote] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState('masuk');

  const [summary, setSummary] = useState({
    masuk: 0,
    keluar: 0,
  });

  const [logs, setLogs] = useState([]);
  const [dailyRecap, setDailyRecap] = useState([]);

  const loadProducts = async () => {
    const { data } = await supabase
      .from('produk')
      .select('*')
      .order('nama');

    setProducts(data || []);
  };

  const loadInventoryData = async () => {
    const { data: logData } = await supabase
      .from('stok_logs')
      .select(`
        *,
        produk (
          nama
        )
      `)
      .order('created_at', { ascending: false });

    const logsData = logData || [];

    setLogs(logsData);

    const today = new Date().toISOString().split('T')[0];

    const todayLogs = logsData.filter(
      (item) => item.created_at?.slice(0, 10) === today
    );

    const masuk = todayLogs
      .filter((item) => item.tipe === 'masuk')
      .reduce((sum, item) => sum + Number(item.jumlah), 0);

    const keluar = todayLogs
      .filter((item) => item.tipe === 'keluar')
      .reduce((sum, item) => sum + Number(item.jumlah), 0);

    setSummary({
      masuk,
      keluar,
    });

    const grouped = {};

    logsData.forEach((item) => {
      const tanggal = item.created_at.slice(0, 10);

      if (!grouped[tanggal]) {
        grouped[tanggal] = {
          tanggal,
          masuk: 0,
          keluar: 0,
        };
      }

      if (item.tipe === 'masuk') {
        grouped[tanggal].masuk += Number(item.jumlah);
      }

      if (item.tipe === 'keluar') {
        grouped[tanggal].keluar += Number(item.jumlah);
      }
    });

    setDailyRecap(
      Object.values(grouped).sort(
        (a, b) => new Date(b.tanggal) - new Date(a.tanggal)
      )
    );
  };

  useEffect(() => {
    loadProducts();
    loadInventoryData();
  }, []);

  const submitStock = async () => {
    if (!selectedProduct) {
      setMessage('Pilih produk terlebih dahulu.');
      return;
    }

    if (!qty || Number(qty) <= 0) {
      setMessage('Jumlah stok tidak valid.');
      return;
    }

    setLoading(true);
    setMessage('');

    const product = products.find(
      (item) => String(item.id) === String(selectedProduct)
    );

    if (!product) {
      setLoading(false);
      setMessage('Produk tidak ditemukan.');
      return;
    }

    const quantity = Number(qty);

    if (mode === 'keluar' && quantity > product.stok) {
      setLoading(false);
      setMessage('Stok tidak mencukupi.');
      return;
    }

    const newStock =
      mode === 'masuk'
        ? product.stok + quantity
        : product.stok - quantity;

    const { error: stockError } = await supabase
      .from('produk')
      .update({
        stok: newStock,
      })
      .eq('id', selectedProduct);

    if (stockError) {
      setLoading(false);
      setMessage(stockError.message);
      return;
    }

    const { error: logError } = await supabase
      .from('stok_logs')
      .insert({
        produk_id: selectedProduct,
        tipe: mode,
        jumlah: quantity,
        keterangan: note || `Stok ${mode}`,
      });

    if (logError) {
      setLoading(false);
      setMessage(logError.message);
      return;
    }

    setMessage(`Stok ${mode} berhasil disimpan.`);
    setQty('');
    setNote('');
    setSelectedProduct('');

    await loadProducts();
    await loadInventoryData();

    setLoading(false);
  };

  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-2xl font-bold text-ink">
          Stok & Inventory
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Kelola stok masuk dan stok keluar produk.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="panel p-5">
          <p className="text-sm text-slate-500">
            Stok Masuk Hari Ini
          </p>

          <h2 className="mt-2 text-3xl font-bold text-emerald-600">
            {summary.masuk}
          </h2>
        </div>

        <div className="panel p-5">
          <p className="text-sm text-slate-500">
            Stok Keluar Hari Ini
          </p>

          <h2 className="mt-2 text-3xl font-bold text-rose-600">
            {summary.keluar}
          </h2>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setMode('masuk')}
          className={`btn-secondary ${
            mode === 'masuk'
              ? 'ring-2 ring-brand-500'
              : ''
          }`}
        >
          <ArrowDownCircle className="h-4 w-4" />
          Stok Masuk
        </button>

        
      </div>

      <section className="panel p-5 space-y-4">
        <div>
          <label className="label">
            Produk
          </label>

          <select
            className="input"
            value={selectedProduct}
            onChange={(e) => setSelectedProduct(e.target.value)}
          >
            <option value="">
              Pilih Produk
            </option>

            {products.map((product) => (
              <option
                key={product.id}
                value={product.id}
              >
                {product.nama} (Stok: {product.stok})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">
            Jumlah
          </label>

          <input
            type="number"
            min="1"
            className="input"
            value={qty}
            onChange={(e) => setQty(e.target.value)}
          />
        </div>

        <div>
          <label className="label">
            Keterangan
          </label>

          <textarea
            className="input min-h-24 resize-none"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Contoh: Restock dari supplier"
          />
        </div>

        {message && (
          <div className="rounded-lg bg-slate-100 p-3 text-sm">
            {message}
          </div>
        )}

        <button
          onClick={submitStock}
          disabled={loading}
          className="btn-primary w-full"
        >
          {loading
            ? 'Menyimpan...'
            : mode === 'masuk'
            ? 'Simpan Stok Masuk'
            : 'Simpan Stok Keluar'}
        </button>
      </section>

      <section className="panel overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-bold">
            Riwayat Stok
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left">Tanggal</th>
                <th className="px-4 py-3 text-left">Produk</th>
                <th className="px-4 py-3 text-left">Tipe</th>
                <th className="px-4 py-3 text-right">Jumlah</th>
                <th className="px-4 py-3 text-left">Keterangan</th>
              </tr>
            </thead>

            <tbody>
              {logs.map((item) => (
                <tr key={item.id} className="border-t">
                  <td className="px-4 py-3">
                    {new Date(item.created_at).toLocaleDateString('id-ID')}
                  </td>

                  <td className="px-4 py-3">
                    {item.produk?.nama}
                  </td>

                  <td className="px-4 py-3">
                    <span className={
                      item.tipe === 'masuk'
                        ? 'text-emerald-600 font-semibold'
                        : 'text-rose-600 font-semibold'
                    }>
                      {item.tipe}
                    </span>
                  </td>

                  <td className="px-4 py-3 text-right">
                    {item.jumlah}
                  </td>

                  <td className="px-4 py-3">
                    {item.keterangan}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-bold">
            Rekap Stok Harian
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left">Tanggal</th>
                <th className="px-4 py-3 text-right">Stok Masuk</th>
                <th className="px-4 py-3 text-right">Stok Keluar</th>
              </tr>
            </thead>

            <tbody>
              {dailyRecap.map((item) => (
                <tr key={item.tanggal} className="border-t">
                  <td className="px-4 py-3">
                    {new Date(item.tanggal).toLocaleDateString('id-ID')}
                  </td>

                  <td className="px-4 py-3 text-right font-semibold text-emerald-600">
                    {item.masuk}
                  </td>

                  <td className="px-4 py-3 text-right font-semibold text-rose-600">
                    {item.keluar}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

    </div>
  );
}