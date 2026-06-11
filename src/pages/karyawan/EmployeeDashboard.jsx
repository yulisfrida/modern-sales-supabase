import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Boxes, ReceiptText, ShoppingCart } from 'lucide-react';
import { StatCard } from '../../components/StatCard';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { formatCurrency } from '../../utils/format';

export function EmployeeDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ produk: 0, transaksi: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const [
  detailData,
  produk,
  karyawan,
  transaksi,
  omzet,
  salesData
] = await Promise.all([
  supabase.from('produk').select('id', { count: 'exact', head: true }).eq('aktif', true),
  supabase.from('penjualan').select('id', { count: 'exact', head: true }).eq('karyawan_id', user.id),
]);

      setStats({
        produk: produk.count ?? 0,
        transaksi: transaksi.count ?? 0,
      });
      setLoading(false);
    };

    if (user?.id) load();
  }, [user?.id]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="text-2xl font-bold text-ink">Dashboard Karyawan</h1>
          <p className="mt-1 text-sm text-slate-500">Ringkasan produk aktif dan penjualan pribadi.</p>
        </div>
        <Link className="btn-primary" to="/karyawan/penjualan">
          <ShoppingCart className="h-4 w-4" />
          Input Penjualan
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard title="Produk Aktif" value={loading ? '...' : stats.produk} icon={Boxes} />
        <StatCard title="Transaksi Saya" value={loading ? '...' : stats.transaksi} icon={ReceiptText} tone="green" />
      </div>
    </div>
  );
}
