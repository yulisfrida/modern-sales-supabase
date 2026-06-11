import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

export default function SalesHistoryPage() {
  const [sales, setSales] = useState([]);

  useEffect(() => {
    loadSales();
  }, []);

  async function loadSales() {
    const { data, error } = await supabase
      .from("penjualan")
      .select(`
        *,
        detail_penjualan (
          qty,
          subtotal,
          produk (
            nama
          )
        ),
        profiles:karyawan_id (
          full_name
        )
      `)
      .order("tanggal", { ascending: false });

    if (!error) {
      setSales(data);
    }
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">
        Riwayat Penjualan
      </h1>

      {sales.map((sale) => (
        <div
          key={sale.id}
          className="bg-white p-4 rounded shadow mb-4"
        >
          <div className="flex justify-between">
            <span>{sale.nomor_invoice}</span>

            <span>
              Rp {Number(sale.total).toLocaleString("id-ID")}
            </span>
          </div>

          <div className="text-sm text-gray-500">
            {new Date(sale.tanggal).toLocaleString()}
          </div>

          <div className="mt-3">
            {sale.detail_penjualan.map((item, index) => (
              <div
                key={index}
                className="flex justify-between"
              >
                <span>
                  {item.produk.nama} x {item.qty}
                </span>

                <span>
                  Rp {Number(item.subtotal).toLocaleString("id-ID")}
                </span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}