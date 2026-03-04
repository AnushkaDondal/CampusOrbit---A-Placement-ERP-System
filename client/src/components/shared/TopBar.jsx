import { useAuthStore } from '../../stores/authStore';
import { HashDisplay } from '../ui/HashDisplay';

export function TopBar({ title }) {
  const { user } = useAuthStore();

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0">
      <h1 className="text-base font-semibold text-gray-900">{title}</h1>
      <div className="flex items-center gap-4">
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
