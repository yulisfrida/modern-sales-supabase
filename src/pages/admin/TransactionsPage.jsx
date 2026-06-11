import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, Printer, RefreshCw, Search } from 'lucide-react';
import { EmptyState } from '../../components/EmptyState';
import { supabase } from '../../lib/supabase';
import { formatCurrency, formatDate } from '../../utils/format';

export function TransactionsPage({ mode = 'admin' }) {
  const [transactions, setTransactions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [noticeMessage, setNoticeMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const getTransactionDate = (transaction) => transaction.tanggal ?? transaction.created_at ?? transaction.createdAt;

  const loadTransactions = async () => {
    setLoading(true);
    setErrorMessage('');
    setNoticeMessage('');

    const { data: sales, error: salesError } = await supabase
      .from('penjualan')
      .select('*');

    if (salesError) {
      setErrorMessage(salesError.message);
      setTransactions([]);
      setLoading(false);
      return;
    }

    const saleRows = sales ?? [];
    const getEmployeeId = (sale) =>
      sale.karyawan_id ?? sale.user_id ?? sale.profile_id ?? sale.created_by ?? sale.kasir_id ?? null;

    const saleIds = saleRows.map((sale) => sale.id);
    const employeeIds = [...new Set(saleRows.map((sale) => getEmployeeId(sale)).filter(Boolean))];

    const [{ data: employees, error: employeesError }, { data: details, error: detailsError }] = await Promise.all([
      employeeIds.length
        ? supabase.from('profiles').select('id, nama, email').in('id', employeeIds)
        : Promise.resolve({ data: [], error: null }),
      saleIds.length
        ? supabase.from('detail_penjualan').select('id, penjualan_id, produk_id, qty, subtotal').in('penjualan_id', saleIds)
        : Promise.resolve({ data: [], error: null }),
    ]);

    if (employeesError || detailsError) {
      setNoticeMessage(
        employeesError?.message ??
          detailsError?.message ??
          'Daftar transaksi tampil, tetapi detail transaksi belum bisa dimuat.',
      );
    }

    const safeDetails = detailsError ? [] : details ?? [];
    const productIds = [...new Set(safeDetails.map((detail) => detail.produk_id).filter(Boolean))];
    const { data: products, error: productsError } = productIds.length
      ? await supabase.from('produk').select('id, nama, sku').in('id', productIds)
      : { data: [], error: null };

    if (productsError) {
      setNoticeMessage(productsError.message);
    }

    const safeEmployees = employeesError ? [] : employees ?? [];
    const safeProducts = productsError ? [] : products ?? [];
    const employeesById = new Map(safeEmployees.map((employee) => [employee.id, employee]));
    const productsById = new Map(safeProducts.map((product) => [String(product.id), product]));
    const detailsBySaleId = safeDetails.reduce((grouped, detail) => {
      const rows = grouped.get(detail.penjualan_id) ?? [];
      rows.push({
        ...detail,
        produk: productsById.get(String(detail.produk_id)) ?? null,
      });
      grouped.set(detail.penjualan_id, rows);
      return grouped;
    }, new Map());

    const normalizedTransactions = saleRows
      .map((sale) => ({
        ...sale,
        profiles: employeesById.get(getEmployeeId(sale)) ?? null,
        detail_penjualan: detailsBySaleId.get(sale.id) ?? [],
      }))
      .sort((a, b) => new Date(getTransactionDate(b) ?? 0) - new Date(getTransactionDate(a) ?? 0));

    setTransactions(normalizedTransactions);
    setLoading(false);
  };

  const printTransaction = (transaction) => {
    setSelected(transaction);
    window.setTimeout(() => {
      window.print();
    }, 100);
  };

  useEffect(() => {
    loadTransactions();
  }, []);

  const filteredTransactions = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    if (!keyword) return transactions;

    return transactions.filter((transaction) =>
      [
        transaction.nomor_invoice,
        transaction.invoice,
        transaction.profiles?.nama,
        transaction.profiles?.email,
        transaction.total,
        ...(transaction.detail_penjualan?.map(
    (detail) => detail.produk?.nama
  ) || []),
        getTransactionDate(transaction),
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(keyword)),
    );
  }, [transactions, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedTransactions = filteredTransactions.slice(startIndex, startIndex + pageSize);
  const totalOmzet = filteredTransactions.reduce((sum, transaction) => sum + Number(transaction.total || 0), 0);

  useEffect(() => {
    setPage(1);
  }, [searchTerm, pageSize]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="text-2xl font-bold text-ink">Seluruh Transaksi</h1>
          <p className="mt-1 text-sm text-slate-500">Pantau semua transaksi yang dibuat oleh karyawan.</p>
        </div>
        <button className="btn-secondary" onClick={loadTransactions} disabled={loading}>
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Muat Ulang
        </button>
      </div>

      {!loading && !errorMessage ? (
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="text-sm font-medium text-slate-500">Total Transaksi</p>
            <p className="mt-2 text-2xl font-bold text-ink">{filteredTransactions.length}</p>
          </div>
  
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="text-sm font-medium text-slate-500">Halaman</p>
            <p className="mt-2 text-2xl font-bold text-ink">
              {currentPage} / {totalPages}
            </p>
          </div>
        </div>
      ) : null}

      {noticeMessage ? (
        <div className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-700">
          Daftar transaksi berhasil dimuat, tetapi sebagian detail belum tersedia: {noticeMessage}
        </div>
      ) : null}

      <section className="panel overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-200 bg-white px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-bold text-ink">Daftar Transaksi</h2>
            <p className="mt-1 text-xs text-slate-500">Cari invoice, karyawan, tanggal, atau nominal transaksi.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-80">
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                className="input pl-9"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Cari transaksi..."
              />
            </div>
            <select className="input w-full sm:w-32" value={pageSize} onChange={(event) => setPageSize(Number(event.target.value))}>
              <option value={5}>5 / halaman</option>
              <option value={10}>10 / halaman</option>
              <option value={25}>25 / halaman</option>
              <option value={50}>50 / halaman</option>
            </select>
          </div>
        </div>

        {errorMessage ? (
          <div className="m-5 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">
            Gagal memuat transaksi: {errorMessage}
          </div>
        ) : loading ? (
          <p className="p-5 text-sm text-slate-500">Memuat transaksi...</p>
        ) : filteredTransactions.length === 0 ? (
          <div className="p-5">
            <EmptyState title="Transaksi tidak ditemukan" description="Coba ubah kata kunci pencarian atau muat ulang data transaksi." />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Invoice</th>
                  <th className="px-5 py-4">Karyawan</th>
                  <th className="px-5 py-4">Tanggal</th>
                  <th className="px-5 py-4">Item</th>
                  <th className="px-5 py-4 text-right">Total</th>
                  <th className="px-5 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {paginatedTransactions.map((item) => (
                  <tr key={item.id} className="transition hover:bg-brand-50/40">
                    <td className="px-5 py-4">
                      <div className="font-bold text-ink">{item.nomor_invoice ?? item.invoice ?? item.id}</div>
                      <div className="mt-1 text-xs text-slate-500">ID: {String(item.id).slice(0, 8)}</div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-semibold text-slate-800">{item.profiles?.nama ?? 'Tidak diketahui'}</div>
                      <div className="mt-1 text-xs text-slate-500">{item.profiles?.email ?? 'Data kasir belum tersambung'}</div>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{formatDate(getTransactionDate(item))}</td>
                    <td className="px-5 py-4">
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                        {item.detail_penjualan?.length ?? 0} item
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="font-bold text-ink">{formatCurrency(item.total)}</div>
                      <div className="mt-1 text-xs font-medium text-emerald-600">Selesai</div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button className="btn-secondary px-2.5" onClick={() => setSelected(item)} aria-label="Lihat detail transaksi">
                          <Eye className="h-4 w-4" />
                        </button>
                        <button className="btn-primary px-2.5" onClick={() => printTransaction(item)} aria-label="Print transaksi">
                          <Printer className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
            <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">
                Menampilkan {startIndex + 1}-{Math.min(startIndex + pageSize, filteredTransactions.length)} dari{' '}
                {filteredTransactions.length} transaksi
              </p>
              <div className="flex items-center gap-2">
                <button className="btn-secondary px-3" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={currentPage === 1}>
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <div className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-ink">
                  {currentPage}
                </div>
                <button className="btn-secondary px-3" onClick={() => setPage((value) => Math.min(totalPages, value + 1))} disabled={currentPage === totalPages}>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {selected ? (
        <div className="print-modal fixed inset-0 z-50 grid place-items-center bg-ink/50 px-4" onClick={() => setSelected(null)}>
          <div className="print-area panel max-h-[90vh] w-full max-w-2xl overflow-y-auto p-5" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <p className="text-sm font-semibold uppercase text-brand-600">Invoice Penjualan</p>
                <h2 className="text-xl font-bold text-ink">{selected.nomor_invoice}</h2>
                <p className="mt-1 text-sm text-slate-500">{formatDate(getTransactionDate(selected))}</p>
              </div>
              <div className="print-hidden flex gap-2">
                <button className="btn-primary" onClick={() => window.print()}>
                  <Printer className="h-4 w-4" />
                  Print
                </button>
                <button className="btn-secondary" onClick={() => setSelected(null)}>
                  Tutup
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-slate-500">Karyawan</p>
                <p className="font-semibold text-ink">{selected.profiles?.nama ?? '-'}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-slate-500">Total</p>
                <p className="font-semibold text-ink">{formatCurrency(selected.total)}</p>
              </div>
            </div>

            {selected.catatan ? (
              <div className="mt-3 rounded-lg bg-slate-50 p-3 text-sm">
                <p className="text-slate-500">Catatan</p>
                <p className="font-medium text-ink">{selected.catatan}</p>
              </div>
            ) : null}

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Produk</th>
                    <th className="px-4 py-3 text-right">Qty</th>
                    <th className="px-4 py-3 text-right">Harga</th>
                    <th className="px-4 py-3 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selected.detail_penjualan?.map((detail) => (
                    <tr key={detail.id}>
                      <td className="px-4 py-3 font-medium text-ink">{detail.produk?.nama ?? '-'}</td>
                      <td className="px-4 py-3 text-right text-slate-600">{detail.qty}</td>
                      <td className="px-4 py-3 text-right text-slate-600">{formatCurrency(detail.subtotal / detail.qty)}</td>
                      <td className="px-4 py-3 text-right font-semibold text-ink">{formatCurrency(detail.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t border-slate-200">
                    <td className="px-4 py-4 text-right font-bold text-ink" colSpan="3">
                      Total
                    </td>
                    <td className="px-4 py-4 text-right font-bold text-ink">{formatCurrency(selected.total)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="mt-6 border-t border-slate-200 pt-4 text-center text-xs text-slate-500">
              Terima kasih. Struk ini dicetak dari aplikasi Modern Sales.
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
