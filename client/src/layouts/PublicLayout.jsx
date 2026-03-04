import { Outlet, Link } from 'react-router-dom';

export function PublicLayout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-indigo-600 tracking-tight">
          PlaceChain
        </Link>
        <div className="flex items-center gap-4">
          <Link to="/verify/record" className="text-sm text-gray-600 hover:text-indigo-600 transition-colors">Verify Record</Link>
          <Link to="/verify/credential" className="text-sm text-gray-600 hover:text-indigo-600 transition-colors">Verify Credential</Link>
          <Link to="/login" className="text-sm text-indigo-600 font-medium hover:text-indigo-700 transition-colors">Sign In</Link>
        </div>
      </header>
      <main className="max-w-2xl mx-auto p-6">
        <Outlet />
      </main>
    </div>
  );
}
