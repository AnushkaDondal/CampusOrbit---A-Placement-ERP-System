import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './stores/authStore';

import { AuthLayout } from './layouts/AuthLayout';
import { DashboardLayout } from './layouts/DashboardLayout';
import { PublicLayout } from './layouts/PublicLayout';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Student
import StudentDashboard from './pages/student/Dashboard';
import Profile from './pages/student/Profile';
import StudentDrives from './pages/student/Drives';
import DriveDetail from './pages/student/DriveDetail';
import MyApplications from './pages/student/MyApplications';
import ApplicationDetail from './pages/student/ApplicationDetail';
import MyCredentials from './pages/student/MyCredentials';
import RaiseDispute from './pages/student/RaiseDispute';
import CareerTools from './pages/student/CareerTools';

// TPO
import TPODashboard from './pages/tpo/Dashboard';
import Students from './pages/tpo/Students';
import StudentDetail from './pages/tpo/StudentDetail';
import TPODrives from './pages/tpo/Drives';
import CreateDrive from './pages/tpo/CreateDrive';
import TPODriveDetail from './pages/tpo/DriveDetail';
import Analytics from './pages/tpo/Analytics';
import IntegrityDashboard from './pages/tpo/IntegrityDashboard';
import Disputes from './pages/tpo/Disputes';
import DisputeDetail from './pages/tpo/DisputeDetail';
import AuditLog from './pages/tpo/AuditLog';
import Shortlisting from './pages/tpo/Shortlisting';
import RoundManagement from './pages/tpo/RoundManagement';
import SelectionPanel from './pages/tpo/SelectionPanel';

// Company
import CompanyDashboard from './pages/company/Dashboard';
import CompanyDrives from './pages/company/Drives';
import CompanyDriveApplicants from './pages/company/DriveApplicants';
import CompanyAiShortlists from './pages/company/AiShortlists';
import CompanyProfile from './pages/company/Profile';

// Admin
import CollegeSettings from './pages/admin/CollegeSettings';
import UserManagement from './pages/admin/UserManagement';
import SystemHealth from './pages/admin/SystemHealth';

// Public
import VerifyCredential from './pages/public/VerifyCredential';
import VerifyRecord from './pages/public/VerifyRecord';

function ProtectedRoute({ children }) {
  const { isAuth } = useAuthStore();
  return isAuth ? children : <Navigate to="/login" replace />;
}

function RequireRole({ role, children }) {
  const { user } = useAuthStore();
  return user?.role === role ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <>
      <Toaster position="top-right" toastOptions={{ style: { background: '#ffffff', color: '#111827', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' } }} />

      <Routes>
        {/* Auth */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* Protected Dashboard */}
        <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          {/* Student */}
          <Route path="/student/dashboard" element={<RequireRole role="student"><StudentDashboard /></RequireRole>} />
          <Route path="/student/profile" element={<RequireRole role="student"><Profile /></RequireRole>} />
          <Route path="/student/drives" element={<RequireRole role="student"><StudentDrives /></RequireRole>} />
          <Route path="/student/drives/:id" element={<RequireRole role="student"><DriveDetail /></RequireRole>} />
          <Route path="/student/applications" element={<RequireRole role="student"><MyApplications /></RequireRole>} />
          <Route path="/student/applications/:id" element={<RequireRole role="student"><ApplicationDetail /></RequireRole>} />
          <Route path="/student/credentials" element={<RequireRole role="student"><MyCredentials /></RequireRole>} />
          <Route path="/student/career-tools" element={<RequireRole role="student"><CareerTools /></RequireRole>} />
          <Route path="/student/disputes" element={<RequireRole role="student"><RaiseDispute /></RequireRole>} />

          {/* TPO */}
          <Route path="/tpo/dashboard" element={<RequireRole role="tpo"><TPODashboard /></RequireRole>} />
          <Route path="/tpo/students" element={<RequireRole role="tpo"><Students /></RequireRole>} />
          <Route path="/tpo/students/:id" element={<RequireRole role="tpo"><StudentDetail /></RequireRole>} />
          <Route path="/tpo/drives" element={<RequireRole role="tpo"><TPODrives /></RequireRole>} />
          <Route path="/tpo/drives/create" element={<RequireRole role="tpo"><CreateDrive /></RequireRole>} />
          <Route path="/tpo/drives/:id" element={<RequireRole role="tpo"><TPODriveDetail /></RequireRole>} />
          <Route path="/tpo/analytics" element={<RequireRole role="tpo"><Analytics /></RequireRole>} />
          <Route path="/tpo/integrity" element={<RequireRole role="tpo"><IntegrityDashboard /></RequireRole>} />
          <Route path="/tpo/disputes" element={<RequireRole role="tpo"><Disputes /></RequireRole>} />
          <Route path="/tpo/disputes/:id" element={<RequireRole role="tpo"><DisputeDetail /></RequireRole>} />
          <Route path="/tpo/audit" element={<RequireRole role="tpo"><AuditLog /></RequireRole>} />
          <Route path="/tpo/drives/:id/shortlist" element={<RequireRole role="tpo"><Shortlisting /></RequireRole>} />
          <Route path="/tpo/drives/:id/rounds" element={<RequireRole role="tpo"><RoundManagement /></RequireRole>} />
          <Route path="/tpo/drives/:id/selection" element={<RequireRole role="tpo"><SelectionPanel /></RequireRole>} />

          {/* Company */}
          <Route path="/company/dashboard" element={<RequireRole role="company"><CompanyDashboard /></RequireRole>} />
          <Route path="/company/drives" element={<RequireRole role="company"><CompanyDrives /></RequireRole>} />
          <Route path="/company/drives/:id" element={<RequireRole role="company"><CompanyDriveApplicants /></RequireRole>} />
          <Route path="/company/ai-shortlists" element={<RequireRole role="company"><CompanyAiShortlists /></RequireRole>} />
          <Route path="/company/profile" element={<RequireRole role="company"><CompanyProfile /></RequireRole>} />

          {/* Admin */}
          <Route path="/admin/settings" element={<RequireRole role="admin"><CollegeSettings /></RequireRole>} />
          <Route path="/admin/users" element={<RequireRole role="admin"><UserManagement /></RequireRole>} />
          <Route path="/admin/health" element={<RequireRole role="admin"><SystemHealth /></RequireRole>} />
        </Route>

        {/* Public */}
        <Route element={<PublicLayout />}>
          <Route path="/verify/credential" element={<VerifyCredential />} />
          <Route path="/verify/record" element={<VerifyRecord />} />
        </Route>

        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  );
}
