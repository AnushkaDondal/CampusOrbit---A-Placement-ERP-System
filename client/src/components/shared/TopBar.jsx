import { useEffect, useState, useRef } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { HashDisplay } from '../ui/HashDisplay';
import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

export function TopBar({ title }) {
  const { user } = useAuthStore();
  const [unread, setUnread] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (user?.role === 'student') {
      api.get('/notifications/unread-count').then(r => setUnread(r.data.data?.count || 0)).catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setShowDropdown(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const openNotifications = async () => {
    setShowDropdown(!showDropdown);
    if (!showDropdown) {
      try {
        const { data } = await api.get('/notifications');
        setNotifications(data.data || []);
      } catch {}
    }
  };

  const markAllRead = async () => {
    try {
      await api.post('/notifications/mark-all-read');
      setUnread(0);
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch {}
  };

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0">
      <h1 className="text-base font-semibold text-gray-900">{title}</h1>
      <div className="flex items-center gap-4">
        {user?.role === 'student' && (
          <div className="relative" ref={dropdownRef}>
            <button onClick={openNotifications} className="relative p-1.5 text-gray-500 hover:text-gray-700 transition-colors">
              <Bell className="w-5 h-5" />
              {unread > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {unread > 9 ? '9+' : unread}
                </span>
              )}
            </button>

            {showDropdown && (
              <div className="absolute right-0 top-10 w-80 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                  <span className="text-sm font-semibold text-gray-900">Notifications</span>
                  {unread > 0 && (
                    <button onClick={markAllRead} className="text-xs text-indigo-600 hover:underline">Mark all read</button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length > 0 ? notifications.slice(0, 15).map(n => (
                    <div key={n._id} className={`px-4 py-3 border-b border-gray-50 hover:bg-gray-50 transition-colors ${!n.read ? 'bg-indigo-50/50' : ''}`}>
                      {n.driveId ? (
                        <Link to={`/student/drives/${typeof n.driveId === 'object' ? n.driveId._id : n.driveId}`} onClick={() => setShowDropdown(false)}>
                          <div className="text-sm font-medium text-gray-900">{n.title}</div>
                          <div className="text-xs text-gray-500 mt-0.5">{n.message}</div>
                        </Link>
                      ) : (
                        <div>
                          <div className="text-sm font-medium text-gray-900">{n.title}</div>
                          <div className="text-xs text-gray-500 mt-0.5">{n.message}</div>
                        </div>
                      )}
                      <div className="text-[10px] text-gray-400 mt-1">{new Date(n.createdAt).toLocaleDateString()}</div>
                    </div>
                  )) : (
                    <div className="px-4 py-6 text-center text-sm text-gray-400">No notifications</div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
        {user?.walletAddress && (
          <HashDisplay hash={user.walletAddress} label="wallet" />
        )}
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-xs">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <span className="text-sm text-gray-700 font-medium hidden sm:block">{user?.name}</span>
        </div>
      </div>
    </header>
  );
}
