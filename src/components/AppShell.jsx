import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Home,
  LayoutDashboard,
  Boxes,
  Package,
  Users,
  ReceiptText,
  Info,
  ShoppingCart,
  User,
  BarChart3,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

const adminLinks = [
  { to: '/admin', label: 'Beranda', icon: Home },

  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },

  { to: '/admin/produk', label: 'Produk', icon: Boxes },

  { to: '/admin/inventory', label: 'Stok & Inventory', icon: Package },

  { to: '/admin/karyawan', label: 'Karyawan', icon: Users },

  { to: '/admin/transaksi', label: 'Transaksi', icon: ReceiptText },

  { to: '/admin/tentang-kami', label: 'Tentang Kami', icon: Info },
];

const karyawanLinks = [
  { to: '/karyawan', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/karyawan/produk', label: 'Produk', icon: Boxes },
  { to: '/karyawan/penjualan', label: 'Penjualan', icon: ShoppingCart },
  

  // MENU BARU
  { to: '/karyawan/transaksi', label: 'Cetak Struk', icon: ReceiptText },
  { to: '/karyawan/profil', label: 'Profil Saya', icon: User },
];
export function AppShell({ role }) {
  const [open, setOpen] = useState(false);
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const links = role === 'admin' ? adminLinks : karyawanLinks;

  const handleLogout = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 bg-slate-900 text-white shadow-2xl transition-transform lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-800 px-5">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-r from-blue-500 to-cyan-400 text-white shadow-lg">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-lg font-bold text-white">Modern Sales</p>
              <p className="text-xs font-medium capitalize text-slate-300"></p>
            </div>
          </div>
          <button className="btn-secondary px-2.5 lg:hidden" onClick={() => setOpen(false)} aria-label="Tutup menu">
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="space-y-1 px-3 py-5">
          {links.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/admin' || item.to === '/karyawan'}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-300 ${
    isActive
      ? 'bg-blue-600 text-white shadow-lg'
      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
  }`
}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 border-t border-slate-200 p-4">
          <div className="mb-3 rounded-2xl bg-slate-800 p-4">
            <p className="text-sm font-semibold text-white">{profile?.nama ?? 'Pengguna'}</p>
            <p className="truncate text-xs text-slate-400">{profile?.email}</p>
          </div>
          <button className="btn-secondary w-full" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Keluar
          </button>
        </div>
      </aside>

      {open ? <div className="fixed inset-0 z-30 bg-ink/30 lg:hidden" onClick={() => setOpen(false)} /> : null}

      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-500 px-6 shadow-xl">
          <button className="btn-secondary px-2.5 lg:hidden" onClick={() => setOpen(true)} aria-label="Buka menu">
            <Menu className="h-4 w-4" />
          </button>
          <div>
            <p className="text-base font-bold text-white">Sistem Penjualan</p>
            <p className="text-xs text-blue-100">Kelola produk, karyawan, dan transaksi secara real-time.</p>
          </div>
          <div className="hidden rounded-2xl bg-white/20 px-4 py-2 text-right backdrop-blur md:block">
            <p className="text-xs font-medium text-blue-100">Masuk sebagai</p>
            <p className="text-sm font-semibold capitalize text-white">{profile?.role}</p>
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl px-4 py-6 md:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
