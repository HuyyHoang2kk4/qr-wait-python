import { createBrowserRouter } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import LandingPage from '@/features/landing/LandingPage';
import LoginPage from '@/features/auth/LoginPage';
import RegisterPage from '@/features/auth/RegisterPage';
import DashboardPage from '@/features/dashboard/DashboardPage';
import QueuesPage from '@/features/queues/QueuesPage';
import StaffPanelPage from '@/features/staff/StaffPanelPage';
import CheckinPage from '@/features/checkin/CheckinPage';
import LiveTrackingPage from '@/features/tracking/LiveTrackingPage';
import TvDisplayPage from '@/features/display/TvDisplayPage';
import QrStudioPage from '@/features/qr-studio/QrStudioPage';
import AnalyticsPage from '@/features/analytics/AnalyticsPage';
import SettingsPage from '@/features/settings/SettingsPage';

/**
 * Bản đồ đường dẫn các màn hình khớp Thiết kế chi tiết Mục 6.2 (SCR-01 .. SCR-11).
 */
export const router = createBrowserRouter([
  { path: '/', element: <LandingPage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  { path: '/c/:qrToken', element: <CheckinPage /> },
  { path: '/ticket/:ticketId', element: <LiveTrackingPage /> },
  { path: '/display/:screenToken', element: <TvDisplayPage /> },
  {
    element: <ProtectedRoute allowedRoles={['OWNER', 'MANAGER']} />,
    children: [
      { path: '/dashboard', element: <DashboardPage /> },
      { path: '/queues', element: <QueuesPage /> },
      { path: '/qr-studio', element: <QrStudioPage /> },
      { path: '/analytics', element: <AnalyticsPage /> },
      { path: '/settings', element: <SettingsPage /> },
    ],
  },
  {
    element: <ProtectedRoute allowedRoles={['STAFF', 'MANAGER', 'OWNER']} />,
    children: [{ path: '/staff/panel', element: <StaffPanelPage /> }],
  },
]);
