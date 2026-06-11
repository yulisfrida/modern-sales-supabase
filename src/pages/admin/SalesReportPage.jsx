import { useState } from 'react';
import { StatCard } from '../../components/StatCard';
import { supabase } from '../../lib/supabase';
import { exportSales } from '../../utils/exportExcel';

export function SalesReportPage() {
  const [data, setData] = useState([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const getReport = async () => {
    const { data: reportData, error } = await supabase
      .from('penjualan')
      .select('*')
      .gte('tanggal', startDate)
      .lte('tanggal', endDate);

    if (error) {
      console.error(error);
      return;
    }

    setData(reportData || []);
  };

  const totalPenjualan = data.reduce(
    (sum, item) => sum + Number(item.total || 0),
    0
  );

  const jumlahTransaksi = data.length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">
          Laporan Penjualan
        </h1>
      </div>

      <div className="flex flex-wrap gap-3">
        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="rounded border px-3 py-2"
        />

        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="rounded border px-3 py-2"
        />

        <button
          onClick={getReport}
          className="rounded bg-blue-600 px-4 py-2 text-white"
        >
          Tampilkan
        </button>

        <button
          onClick={() => exportSales(data)}
          className="rounded bg-green-600 px-4 py-2 text-white"
        >
          Export Excel
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <StatCard
          title="Total Penjualan"
          value={`Rp ${totalPenjualan.toLocaleString('id-ID')}`}
        />

        <StatCard
          title="Jumlah Transaksi"
          value={jumlahTransaksi}
        />
      </div>

      <div className="panel overflow-hidden">
        <table className="w-full">
          <thead>
            <tr>
              <th className="p-3 text-left">Invoice</th>
              <th className="p-3 text-left">Tanggal</th>
              <th className="p-3 text-right">Total</th>
            </tr>
          </thead>

          <tbody>
            {data.map((item) => (
              <tr
  key={item.id}
  className="transition hover:bg-blue-50"
>
                <td className="p-3">
                  {item.nomor_invoice}
                </td>

                <td className="p-3">
                  {item.tanggal}
                </td>

                <td className="p-3 text-right">
                  Rp {Number(item.total).toLocaleString('id-ID')}
                </td>
              </tr>
            ))}

            {data.length === 0 && (
              <tr>
                <td
                  colSpan={3}
                  className="p-4 text-center text-slate-500"
                >
                  Belum ada data laporan
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}