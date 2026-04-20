import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { LayoutDashboard, Users, Briefcase, FileText, Shield, ChartBar, MessageSquare, Award, Settings, LogOut, Brain } from 'lucide-react';
import { clsx } from 'clsx';

const NAV = {
  student: [
    { to: '/student/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/student/drives', icon: Briefcase, label: 'Drives' },
    { to: '/student/applications', icon: FileText, label: 'My Applications' },
    { to: '/student/credentials', icon: Award, label: 'Credentials' },
    { to: '/student/career-tools', icon: Brain, label: 'AI Career Tools' },
    { to: '/student/disputes', icon: MessageSquare, label: 'Raise Dispute' },
    { to: '/student/profile', icon: Users, label: 'Profile' },
  ],
  tpo: [
    { to: '/tpo/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/tpo/students', icon: Users, label: 'Students' },
    { to: '/tpo/drives', icon: Briefcase, label: 'Drives' },
    { to: '/tpo/integrity', icon: Shield, label: 'Integrity' },
    { to: '/tpo/disputes', icon: MessageSquare, label: 'Disputes' },
    { to: '/tpo/analytics', icon: ChartBar, label: 'Analytics' },
    { to: '/tpo/audit', icon: FileText, label: 'Audit Log' },
  ],
  company: [
    { to: '/company/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/company/drives', icon: Briefcase, label: 'Drives' },
    { to: '/company/ai-shortlists', icon: Brain, label: 'AI Shortlists' },
    { to: '/company/profile', icon: Users, label: 'Profile' },
  ],
  admin: [
    { to: '/admin/settings', icon: Settings, label: 'College Settings' },
    { to: '/admin/users', icon: Users, label: 'User Management' },
    { to: '/admin/health', icon: Shield, label: 'System Health' },
  ],
};

const ROLE_COLORS = {
  student: 'bg-indigo-100 text-indigo-700',
  tpo: 'bg-green-100 text-green-700',
  company: 'bg-blue-100 text-blue-700',
  admin: 'bg-amber-100 text-amber-700',
};

export function Sidebar() {
  const { user, logout } = useAuthStore();
  const navItems = NAV[user?.role] || [];

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-full">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <img src="/logo.png" alt="CampusOrbit" className="h-8 w-auto" />
          <div>
            <div className="text-lg font-bold text-indigo-600 tracking-tight">CampusOrbit</div>
            <div className="text-xs text-gray-400 font-medium uppercase tracking-wide">Empowering Students</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to} to={to}
            className={({ isActive }) => clsx(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors',
              isActive
                ? 'bg-indigo-50 text-indigo-700 font-semibold border-l-4 border-indigo-600 pl-2'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
            )}
          >
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User footer */}
      <div className="px-4 py-4 border-t border-gray-100 bg-gray-50">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-gray-900 truncate">{user?.name}</div>
            <span className={clsx('text-xs font-medium px-1.5 py-0.5 rounded capitalize', ROLE_COLORS[user?.role] || 'bg-gray-100 text-gray-600')}>
              {user?.role}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          className="flex items-center gap-2 text-sm text-red-500 hover:text-red-700 hover:bg-red-50 w-full px-2 py-1.5 rounded-lg transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
