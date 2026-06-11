import { useEffect, useState } from 'react';
import {
  Boxes,
  ReceiptText,
  TrendingUp,
  Users,
} from 'lucide-react';

import { StatCard } from '../../components/StatCard';
import { supabase } from '../../lib/supabase';
import {
  formatCurrency,
  formatDate,
} from '../../utils/format';

import SalesChart from '../../components/SalesChart';
import { ExportButton } from '../../components/ExportButton';
import { exportSales } from '../../utils/exportExcel';

export function AdminDashboard() {
  const [stats, setStats] = useState({
    produk: 0,
    karyawan: 0,
    transaksi: 0,
    omzet: 0,
  });

  const [recent, setRecent] = useState([]);
  const [sales, setSales] = useState([]);
  const [topProducts, setTopProducts] =
    useState([]);
  const [lowStock, setLowStock] =
    useState([]);

  const [loading, setLoading] =
    useState(true);
    const exportAllSales = async () => {
  const { data, error } = await supabase
    .from('penjualan')
    .select(`
      nomor_invoice,
      tanggal,
      total
    `)
    .order('tanggal', {
      ascending: false,
    });

  if (error) {
    console.error(
      'Gagal export:',
      error
    );
    return;
  }

  exportSales(data || []);
};

  useEffect(() => {
    const load = async () => {
      setLoading(true);

      const [
        produk,
        karyawan,
        transaksi,
        omzet,
        salesData,
      ] = await Promise.all([
        supabase
          .from('produk')
          .select('id', {
            count: 'exact',
            head: true,
          }),

        supabase
          .from('profiles')
          .select('id', {
            count: 'exact',
            head: true,
          })
          .eq('role', 'karyawan'),

        supabase
          .from('penjualan')
          .select('id', {
            count: 'exact',
            head: true,
          }),

        supabase
          .from('penjualan')
          .select('total'),

        supabase
          .from('penjualan')
          .select('tanggal,total')
          .order('tanggal', {
            ascending: true,
          }),
      ]);

      const { data: recentData } =
        await supabase
          .from('penjualan')
          .select(`
            id,
            nomor_invoice,
            total,
            tanggal
          `)
          .order('tanggal', {
            ascending: false,
          })
          .limit(5);

      // NOTIFIKASI STOK MENIPIS
      const { data: lowStockData } =
        await supabase
          .from('produk')
          .select('id,nama,stok')
          .lte('stok', 5)
          .eq('aktif', true)
          .order('stok', {
            ascending: true,
          });

      // PRODUK TERLARIS
      const {
        data: detailPenjualan,
      } = await supabase
        .from('detail_penjualan')
        .select(
          'id,produk_id,qty'
        );

      const {
        data: produkData,
      } = await supabase
        .from('produk')
        .select('id,nama');

      const ranking = {};

      (detailPenjualan || []).forEach(
        (item) => {
          const produkItem =
            produkData?.find(
              (p) =>
                Number(p.id) ===
                Number(
                  item.produk_id
                )
            );

          if (!produkItem) return;

          ranking[
            produkItem.nama
          ] =
            (ranking[
              produkItem.nama
            ] || 0) +
            Number(item.qty || 0);
        }
      );

      const hasil =
        Object.entries(ranking)
          .sort(
            (a, b) =>
              b[1] - a[1]
          )
          .slice(0, 5);

      setTopProducts(hasil);

      setStats({
        produk: produk.count ?? 0,
        karyawan:
          karyawan.count ?? 0,
        transaksi:
          transaksi.count ?? 0,
        omzet:
          omzet.data?.reduce(
            (sum, item) =>
              sum +
              Number(
                item.total || 0
              ),
            0
          ) ?? 0,
      });

      setRecent(recentData ?? []);
      setSales(salesData.data ?? []);
      setLowStock(
        lowStockData ?? []
      );

      setLoading(false);
    };

    load();
  }, []);

  const chartData = sales.map(
    (item) => ({
      tanggal: new Date(
        item.tanggal
      ).toLocaleDateString(
        'id-ID'
      ),
      total: Number(item.total),
    })
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
  <div>
    <h1 className="text-2xl font-bold text-ink">
      Dashboard Admin
    </h1>

    <p className="mt-1 text-sm text-slate-500">
      Ringkasan performa toko dan
      transaksi terbaru.
    </p>
  </div>

  <ExportButton
    onClick={exportAllSales}
    label="Export Excel"
  />
</div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Produk"
          value={
            loading
              ? '...'
              : stats.produk
          }
          icon={Boxes}
        />

        <StatCard
          title="Karyawan"
          value={
            loading
              ? '...'
              : stats.karyawan
          }
          icon={Users}
          tone="green"
        />

        <StatCard
          title="Transaksi"
          value={
            loading
              ? '...'
              : stats.transaksi
          }
          icon={ReceiptText}
          tone="amber"
        />

        <StatCard
          title="Total Omzet"
          value={
            loading
              ? '...'
              : formatCurrency(
                  stats.omzet
                )
          }
          icon={TrendingUp}
          tone="rose"
        />
      </div>

      {/* GRAFIK PENJUALAN */}
      <section className="panel p-5">
        <h2 className="mb-4 font-bold text-ink">
          Grafik Penjualan
        </h2>

        <SalesChart
          data={chartData}
        />
      </section>

      {/* NOTIFIKASI STOK MENIPIS */}
      <section className="panel p-5">
        <h2 className="mb-4 font-bold text-red-600">
          ⚠️ Notifikasi Stok Menipis
        </h2>

        {lowStock.length === 0 ? (
          <p className="text-green-600">
            Semua stok masih aman.
          </p>
        ) : (
          lowStock.map((item) => (
            <div
              key={item.id}
              className="flex justify-between border-b py-2"
            >
              <span>
                {item.nama}
              </span>

              <span className="font-bold text-red-600">
                Sisa {item.stok}
              </span>
            </div>
          ))
        )}
      </section>

      {/* PRODUK TERLARIS */}
      <section className="panel p-5">
        <h2 className="mb-4 font-bold text-ink">
          Produk Terlaris
        </h2>

        {topProducts.length ===
        0 ? (
          <p className="text-slate-500">
            Belum ada data
            penjualan.
          </p>
        ) : (
          topProducts.map(
            ([nama, qty]) => (
              <div
                key={nama}
                className="flex justify-between border-b py-2"
              >
                <span>
                  {nama}
                </span>

                <span>
                  {qty} terjual
                </span>
              </div>
            )
          )
        )}
      </section>

      {/* TRANSAKSI TERBARU */}
      <section className="panel overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-bold text-ink">
            Transaksi Terbaru
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">
                  Invoice
                </th>

                <th className="px-5 py-3">
                  Tanggal
                </th>

                <th className="px-5 py-3 text-right">
                  Total
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {recent.map(
                (item) => (
                  <tr
                    key={item.id}
                  >
                    <td className="px-5 py-4 font-semibold text-ink">
                      {
                        item.nomor_invoice
                      }
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(
                        item.tanggal
                      )}
                    </td>

                    <td className="px-5 py-4 text-right font-semibold text-ink">
                      {formatCurrency(
                        item.total
                      )}
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}