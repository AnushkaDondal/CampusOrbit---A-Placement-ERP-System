import { Outlet, Link } from 'react-router-dom';
import { Shield } from 'lucide-react';

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Left panel — brand */}
      <div className="hidden lg:flex lg:w-1/2 bg-indigo-600 flex-col justify-between p-12">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <img src="/logo.png" alt="CampusOrbit" className="h-10 w-auto brightness-0 invert" />
            <div className="text-white font-bold text-2xl tracking-tight">CampusOrbit</div>
          </div>
          <div className="text-indigo-200 text-sm mt-1">Empowering Students</div>
        </div>
        <div className="space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-indigo-500 flex items-center justify-center shrink-0 mt-0.5">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-white font-semibold text-sm">Tamper-proof credentials</div>
              <div className="text-indigo-200 text-xs mt-1">Every placement record is anchored on blockchain — immutable, verifiable, trusted.</div>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-indigo-500 flex items-center justify-center shrink-0 mt-0.5">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div>
              <div className="text-white font-semibold text-sm">Real-time analytics</div>
              <div className="text-indigo-200 text-xs mt-1">Branch-wise placement tracking, company-wise breakdowns, live integrity scores.</div>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-indigo-500 flex items-center justify-center shrink-0 mt-0.5">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <div>
              <div className="text-white font-semibold text-sm">Role-based access</div>
              <div className="text-indigo-200 text-xs mt-1">Students, TPO coordinators, and admins — each with tailored dashboards.</div>
            </div>
          </div>
        </div>
        <div className="text-indigo-300 text-xs">
          © 2026 CampusOrbit. All rights reserved.
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8 text-center">
            <div className="flex items-center justify-center gap-2">
              <img src="/logo.png" alt="CampusOrbit" className="h-8 w-auto" />
              <div className="text-2xl font-bold text-indigo-600">CampusOrbit</div>
            </div>
            <div className="text-gray-500 text-sm mt-1">Empowering Students</div>
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
