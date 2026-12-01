import { lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import PublicLayout from './components/layout/PublicLayout';
import DashboardLayout from './components/layout/DashboardLayout';

// Public
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Browse from './pages/Browse';
import ItemDetails from './pages/ItemDetails';
import NotFound from './pages/NotFound';

// Logged-in app
import ReportItem from './pages/ReportItem';
import Overview from './pages/dashboard/Overview';
import MyReports from './pages/dashboard/MyReports';
import MyClaims from './pages/dashboard/MyClaims';
import ClaimsReceived from './pages/dashboard/ClaimsReceived';
import Notifications from './pages/dashboard/Notifications';
import Profile from './pages/dashboard/Profile';

// Admin (lazy-loaded so students never download the charting library)
const AdminOverview = lazy(() => import('./pages/admin/AdminOverview'));
const AdminReports = lazy(() => import('./pages/admin/AdminReports'));
const AdminClaims = lazy(() => import('./pages/admin/AdminClaims'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));

export default function App() {
  return (
    <Routes>
      {/* Full-screen auth pages */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Public site: navbar + footer */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/browse" element={<Browse />} />
        <Route path="/items/:id" element={<ItemDetails />} />
      </Route>

      {/* Logged-in app: sidebar dashboard layout */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Overview />} />
          <Route path="/dashboard/reports" element={<MyReports />} />
          <Route path="/dashboard/claims" element={<MyClaims />} />
          <Route path="/dashboard/claims-received" element={<ClaimsReceived />} />
          <Route path="/dashboard/notifications" element={<Notifications />} />
          <Route path="/dashboard/profile" element={<Profile />} />
          <Route path="/report" element={<ReportItem />} />
          <Route path="/report/edit/:id" element={<ReportItem />} />
        </Route>
        <Route path="/profile" element={<Navigate to="/dashboard/profile" replace />} />
      </Route>

      {/* Admin panel */}
      <Route element={<AdminRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/admin" element={<AdminOverview />} />
          <Route path="/admin/reports" element={<AdminReports />} />
          <Route path="/admin/claims" element={<AdminClaims />} />
          <Route path="/admin/users" element={<AdminUsers />} />
        </Route>
      </Route>

      {/* 404 inside the public layout */}
      <Route element={<PublicLayout />}>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
