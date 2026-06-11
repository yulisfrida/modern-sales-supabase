import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import SalesChart from "../../components/SalesChart";
import { ExportButton } from '../../components/ExportButton';
import { exportSales } from '../../utils/exportExcel';

export default function DashboardPage() {
  const [sales, setSales] = useState([]);

  useEffect(() => {
    loadSales();
  }, []);

  async function loadSales() {
    const { data, error } = await supabase
  .from('profiles')
  .select('*')
  .eq('aktif', true);
      .order("tanggal", { ascending: true });

    if (error) {
      console.error(error);
      return;
    }

    setSales(data || []);
  }

  const totalOmzet = sales.reduce(
    (sum, item) => sum + Number(item.total),
    0
  );

  const totalTransaksi = sales.length;

  const chartData = sales.map((item) => ({
    tanggal: new Date(item.tanggal).toLocaleDateString("id-ID"),
    total: Number(item.total),
  }));

  return (
    <div className="min-h-screen bg-slate-100 p-6">

      <div className="mb-6 rounded-3xl bg-gradient-to-r from-blue-600 to-cyan-500 p-6 text-white shadow-xl">
  <div className="flex items-center justify-between">
    <div>
      <h1 className="text-3xl font-bold">
        Dashboard Admin
      </h1>

      <p className="mt-2 text-blue-100">
        Ringkasan performa toko dan penjualan
      </p>
    </div>

    <ExportButton
      onClick={() => exportSales(sales)}
      label="Export Excel"
    />
  </div>
</div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">

        <div className="rounded-3xl bg-white p-6 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl">
          <h3 className="text-gray-500">
            Total Transaksi
          </h3>

          <p className="text-3xl font-bold">
            {totalTransaksi}
          </p>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-lg">
          <h3 className="text-gray-500">
            Total Omzet
          </h3>

          <p className="text-3xl font-bold">
            Rp {totalOmzet.toLocaleString("id-ID")}
          </p>
        </div>

      </div>

      <div className="bg-white rounded-lg shadow p-4">

        <h2 className="text-lg font-semibold mb-4">
          Grafik Penjualan
        </h2>

        <SalesChart data={chartData} />

      </div>

    </div>
  );
}