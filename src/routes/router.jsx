import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { ProtectedRoute } from './ProtectedRoute';
import { LoginPage } from '../pages/LoginPage';
import { AdminDashboard } from '../pages/admin/AdminDashboard';
import { ProductsPage } from '../pages/shared/ProductsPage';
import { EmployeesPage } from '../pages/admin/EmployeesPage';
import { TransactionsPage } from '../pages/admin/TransactionsPage';
import { AboutPage } from '../pages/admin/AboutPage';
import { EmployeeDashboard } from '../pages/karyawan/EmployeeDashboard';
import { SalesPage } from '../pages/karyawan/SalesPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { SalesReportPage } from '../pages/admin/SalesReportPage';
import { InventoryPage } from '../pages/admin/InventoryPage';
import { ProfilePage } from '../pages/karyawan/ProfilePage';
import { HomePage } from "../pages/shared/HomePage";


export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/login" replace /> },
  { path: '/login', element: <LoginPage /> },

  {
  element: <ProtectedRoute allowedRoles={['admin']} />,
  children: [
      {
  path: '/admin',
  element: <AppShell role="admin" />,
  children: [
    { index: true, element: <HomePage /> },
        { path: 'dashboard', element: <AdminDashboard /> },
        { path: 'produk', element: <ProductsPage mode="admin" /> },
        { path: 'inventory', element: <InventoryPage /> },
        { path: 'karyawan', element: <EmployeesPage /> },
        { path: 'transaksi', element: <TransactionsPage /> },
        { path: 'laporan', element: <SalesReportPage /> },
        { path: 'tentang-kami', element: <AboutPage /> },
        

      ],
    },
  ],
},
  {
    element: <ProtectedRoute allowedRoles={['karyawan']} />,
    children: [
      {
        path: '/karyawan',
        element: <AppShell role="karyawan" />,
        children: [
          { index: true, element: <EmployeeDashboard /> },
          { path: 'produk', element: <ProductsPage mode="karyawan" /> },
          { path: 'penjualan', element: <SalesPage /> },
          { path: 'transaksi', element: <TransactionsPage /> },
          { path: 'profil', element: <ProfilePage /> },

        ],
      },
    ],
  },

  { path: '*', element: <NotFoundPage /> },
]);