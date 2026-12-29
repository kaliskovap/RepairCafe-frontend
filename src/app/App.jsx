import { Navigate, Route, Routes, Outlet } from 'react-router-dom';
import LandingPage from '../pages/LandingPage.jsx';
import CreateRequestPage from '../pages/CreateRequestPage.jsx';
import RequestsPage from '../pages/RequestsPage.jsx';
import RequestDetailPage from '../pages/RequestDetailPage.jsx';
import RequestInterestsPage from '../pages/RequestInterestsPage.jsx';
import MyRepairsPage from '../pages/MyRepairsPage.jsx';
import MyRequestsPage from '../pages/MyRequestsPage.jsx';
import RepairsCalendarPage from '../pages/RepairsCalendarPage.jsx';
import LoginPage from '../pages/LoginPage.jsx';
import AdminUsersPage from '../pages/AdminUsersPage.jsx';
import AdminOverviewPage from '../pages/AdminOverviewPage.jsx';
import AdminRequestsPage from '../pages/AdminRequestsPage.jsx';
import AdminCategoriesPage from '../pages/AdminCategoriesPage.jsx';
import AdminVolunteerProfilesPage from '../pages/AdminVolunteerProfilesPage.jsx';
import AdminAuditLogPage from '../pages/AdminAuditLogPage.jsx';
import VolunteerInfoPage from '../pages/VolunteerInfoPage.jsx';
import UserSettingsPage from '../pages/UserSettingsPage.jsx';
import AppHeader from './AppHeader.jsx';
import AppSidebar from './AppSidebar.jsx';

function AppLayout() {
  return <div className="app-frame"><AppHeader/><div className="app-shell"><AppSidebar/><div className="app-main"><Outlet/></div></div></div>;
}

export default function App() {
  return <Routes>
    <Route path="/" element={<LandingPage />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/volunteer" element={<VolunteerInfoPage />} />
    <Route element={<AppLayout/>}>
      <Route path="/settings" element={<UserSettingsPage />} />
      <Route path="/requests/new" element={<CreateRequestPage />} />
      <Route path="/requests" element={<RequestsPage />} />
      <Route path="/requests/:id" element={<RequestDetailPage />} />
      <Route path="/requests/:id/interests" element={<RequestInterestsPage />} />
      <Route path="/my-repairs" element={<MyRepairsPage />} />
      <Route path="/my-requests" element={<MyRequestsPage />} />
      <Route path="/my-repairs/calendar" element={<RepairsCalendarPage />} />
      <Route path="/admin" element={<AdminOverviewPage />} />
      <Route path="/admin/users" element={<AdminUsersPage />} />
      <Route path="/admin/requests" element={<AdminRequestsPage />} />
      <Route path="/admin/categories" element={<AdminCategoriesPage />} />
      <Route path="/admin/volunteers" element={<AdminVolunteerProfilesPage />} />
      <Route path="/admin/audit-log" element={<AdminAuditLogPage />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}
