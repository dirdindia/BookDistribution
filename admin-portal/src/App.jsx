import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoaderProvider } from './context/LoaderContext';
import { DialogProvider } from './context/DialogContext';
import GlobalLoader from './components/GlobalLoader';

// Layout & Login
import AdminLayout from './components/AdminLayout';
import LoginPage from './pages/LoginPage';

// Level 0: Super Admin Pages
import SuperAdminDashboard from './pages/superadmin/SuperAdminDashboard';
import LocationsManagement from './pages/superadmin/LocationsManagement';
import TempleOnboarding from './pages/superadmin/TempleOnboarding';
import NationalTargetAllocation from './pages/superadmin/NationalTargetAllocation';
import CampaignsManagement from './pages/superadmin/CampaignsManagement';
import MasterBookCatalog from './pages/superadmin/MasterBookCatalog';
import NationalAnalytics from './pages/superadmin/NationalAnalytics';
import BroadcastRemarks from './pages/superadmin/BroadcastRemarks';

// Level 1: Temple Super Master Admin Pages
import TempleDashboard from './pages/templeadmin/TempleDashboard';
import CategoryManagement from './pages/templeadmin/CategoryManagement';
import TempleTargetBreakdown from './pages/templeadmin/TempleTargetBreakdown';
import TempleMonitoring from './pages/templeadmin/TempleMonitoring';
import TempleRemarks from './pages/templeadmin/TempleRemarks';

// Level 2: Category Master Admin Pages
import CategoryDashboard from './pages/categoryadmin/CategoryDashboard';
import CenterManagement from './pages/categoryadmin/CenterManagement';
import CenterTargetAllocation from './pages/categoryadmin/CenterTargetAllocation';
import CategoryMonitoring from './pages/categoryadmin/CategoryMonitoring';
import CategoryRemarks from './pages/categoryadmin/CategoryRemarks';

// Level 3: Center Incharge Pages
import CenterDashboard from './pages/centerincharge/CenterDashboard';
import DevoteeManagement from './pages/centerincharge/DevoteeManagement';
import DevoteeTargetAllocation from './pages/centerincharge/DevoteeTargetAllocation';
import CenterMonitoring from './pages/centerincharge/CenterMonitoring';
import LogVerification from './pages/centerincharge/LogVerification';
import CenterRemarks from './pages/centerincharge/CenterRemarks';

// Level 4: Devotee (Sankirtan Distributor) Pages
import DevoteeDashboard from './pages/devotee/DevoteeDashboard';
import DevoteeTargets from './pages/devotee/DevoteeTargets';
import DevoteeMonitoring from './pages/devotee/DevoteeMonitoring';
import DevoteeLeads from './pages/devotee/DevoteeLeads';
import DevoteeRemarks from './pages/devotee/DevoteeRemarks';

// Universal Hierarchy Settings Page (Password, Security, Profile)
import SettingsPage from './pages/SettingsPage';

// Protected Route Guard: If not authenticated, always sends to /login
function ProtectedRoute({ children }) {
  const { currentUser } = useAuth();
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

// Role-based Index redirect when visiting '/'
function RoleBasedIndex() {
  const { currentUser } = useAuth();
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  switch (currentUser.level) {
    case 1:
      return <Navigate to="/temple" replace />;
    case 2:
      return <Navigate to="/category" replace />;
    case 3:
      return <Navigate to="/center" replace />;
    case 4:
      return <Navigate to="/devotee" replace />;
    case 0:
    default:
      return <SuperAdminDashboard />;
  }
}

export default function App() {
  return (
    <LoaderProvider>
      <DialogProvider>
        <AuthProvider>
          <GlobalLoader />
          <Routes>
            {/* Public Login Route */}
            <Route path="/login" element={<LoginPage />} />

          {/* Protected Main Admin Portal with Multi-Tier Nested Routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            {/* Dynamic Dashboard Index per Role */}
            <Route index element={<RoleBasedIndex />} />
            <Route path="dashboard" element={<RoleBasedIndex />} />

            {/* Universal Settings Route for All Panels */}
            <Route path="settings" element={<SettingsPage />} />
            <Route path="temple/settings" element={<SettingsPage />} />
            <Route path="category/settings" element={<SettingsPage />} />
            <Route path="center/settings" element={<SettingsPage />} />
            <Route path="devotee/settings" element={<SettingsPage />} />

            {/* Level 0: Super Admin Routes */}
            <Route path="locations" element={<LocationsManagement />} />
            <Route path="temples" element={<TempleOnboarding />} />
            <Route path="targets" element={<NationalTargetAllocation />} />
            <Route path="campaigns" element={<CampaignsManagement />} />
            <Route path="books" element={<MasterBookCatalog />} />
            <Route path="analytics" element={<NationalAnalytics />} />
            <Route path="broadcasts" element={<BroadcastRemarks />} />

            {/* Level 1: Temple Super Master Admin Routes */}
            <Route path="temple" element={<TempleDashboard />} />
            <Route path="temple/categories" element={<CategoryManagement />} />
            <Route path="temple/targets" element={<TempleTargetBreakdown />} />
            <Route path="temple/monitoring" element={<TempleMonitoring />} />
            <Route path="temple/remarks" element={<TempleRemarks />} />

            {/* Level 2: Category Master Admin Routes */}
            <Route path="category" element={<CategoryDashboard />} />
            <Route path="category/centers" element={<CenterManagement />} />
            <Route path="category/targets" element={<CenterTargetAllocation />} />
            <Route path="category/monitoring" element={<CategoryMonitoring />} />
            <Route path="category/remarks" element={<CategoryRemarks />} />

            {/* Level 3: Center Incharge Routes */}
            <Route path="center" element={<CenterDashboard />} />
            <Route path="center/devotees" element={<DevoteeManagement />} />
            <Route path="center/targets" element={<DevoteeTargetAllocation />} />
            <Route path="center/monitoring" element={<CenterMonitoring />} />
            <Route path="center/verification" element={<LogVerification />} />
            <Route path="center/remarks" element={<CenterRemarks />} />

            {/* Level 4: Devotee Routes */}
            <Route path="devotee" element={<DevoteeDashboard />} />
            <Route path="devotee/targets" element={<DevoteeTargets />} />
            <Route path="devotee/monitoring" element={<DevoteeMonitoring />} />
            <Route path="devotee/leads" element={<DevoteeLeads />} />
            <Route path="devotee/remarks" element={<DevoteeRemarks />} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>

          {/* Root Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </AuthProvider>
      </DialogProvider>
    </LoaderProvider>
  );
}
