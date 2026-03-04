import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { NeonButton } from '../../components/ui/NeonButton';
import { Modal } from '../../components/ui/Modal';
import { HashDisplay } from '../../components/ui/HashDisplay';

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  confirmPassword: z.string(),
  role: z.enum(['student', 'tpo', 'admin', 'company']),
  collegeCode: z.string().min(1),
  companyId: z.string().optional(),
  companyName: z.string().optional(),
  companyAddress: z.string().optional(),
  phone: z.string().optional(),
  tpoId: z.string().optional(),
}).refine(d => d.password === d.confirmPassword, { message: "Passwords don't match", path: ['confirmPassword'] });

const DASHBOARD = { student: '/student/dashboard', tpo: '/tpo/dashboard', admin: '/admin/settings', company: '/company/dashboard' };

const INPUT_CLASS = 'w-full bg-white border border-gray-300 rounded-lg px-4 py-2.5 text-gray-900 text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100';

export default function Register() {
  const { register: registerUser } = useAuthStore();
  const navigate = useNavigate();
  const [walletInfo, setWalletInfo] = useState(null);
  const [registeredRole, setRegisteredRole] = useState(null);
  const [saved, setSaved] = useState(false);
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) });

  const selectedRole = watch('role');

  const onSubmit = async (data) => {
    const payload = {
      name: data.name, email: data.email, password: data.password,
      role: data.role, collegeCode: data.collegeCode,
    };
    if (data.role === 'company') {
      payload.companyId = data.companyId;
      payload.companyName = data.companyName;
      payload.companyAddress = data.companyAddress;
      payload.phone = data.phone;
    }
    if (data.role === 'tpo') {
      payload.tpoId = data.tpoId;
      payload.phone = data.phone;
    }
    const result = await registerUser(payload);
    if (result.mnemonic) {
      setRegisteredRole(result.user.role);
      setWalletInfo({ walletAddress: result.walletAddress, mnemonic: result.mnemonic });
    } else {
      navigate(DASHBOARD[result.user.role] || '/login');
    }
  };

  const handleContinue = () => {
    setWalletInfo(null);
    navigate(DASHBOARD[registeredRole] || '/login');
  };

  return (
    <>
      <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-1">Create Account</h2>
        <p className="text-sm text-gray-500 mb-6">Join your placement portal</p>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {[
            { name: 'name', label: 'Full Name', type: 'text' },
            { name: 'email', label: 'Email', type: 'email' },
            { name: 'password', label: 'Password', type: 'password' },
            { name: 'confirmPassword', label: 'Confirm Password', type: 'password' },
            { name: 'collegeCode', label: 'College Code', type: 'text' },
          ].map(({ name, label, type }) => (
            <div key={name}>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
              <input {...register(name)} type={type} className={INPUT_CLASS} />
              {errors[name] && <p className="text-red-600 text-xs mt-1">{errors[name].message}</p>}
            </div>
          ))}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Role</label>
            <select {...register('role')} className={INPUT_CLASS}>
              <option value="student">Student</option>
              <option value="tpo">TPO Staff</option>
              <option value="company">Company</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          {selectedRole === 'company' && (
            <>
              {[
                { name: 'companyId', label: 'Company ID', type: 'text' },
                { name: 'companyName', label: 'Company Name', type: 'text' },
                { name: 'companyAddress', label: 'Company Address', type: 'text' },
                { name: 'phone', label: 'Phone', type: 'tel' },
              ].map(({ name, label, type }) => (
                <div key={name}>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
                  <input {...register(name)} type={type} className={INPUT_CLASS} />
                </div>
              ))}
            </>
          )}

          {selectedRole === 'tpo' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">TPO ID</label>
                <input {...register('tpoId')} type="text" className={INPUT_CLASS} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone</label>
                <input {...register('phone')} type="tel" className={INPUT_CLASS} />
              </div>
            </>
          )}

          <NeonButton type="submit" disabled={isSubmitting} className="w-full justify-center">
            {isSubmitting ? 'Creating account...' : 'Create Account'}
          </NeonButton>
        </form>
        <p className="text-center text-gray-500 text-sm mt-5">
          Already have an account?{' '}
          <Link to="/login" className="text-indigo-600 hover:text-indigo-700 font-medium">Sign in</Link>
        </p>
      </div>

      <Modal isOpen={!!walletInfo} onClose={() => {}} title="Save Your Wallet — IMPORTANT">
        <div className="space-y-4">
          <p className="text-sm text-red-600 font-medium">This is shown ONCE. Save your mnemonic phrase now.</p>
          <div>
            <label className="text-xs text-gray-500">Wallet Address</label>
            <HashDisplay hash={walletInfo?.walletAddress} />
          </div>
          <div>
            <label className="text-xs text-gray-500">Mnemonic Phrase (secret — save offline)</label>
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 font-mono text-xs text-gray-900 break-all mt-1">
              {walletInfo?.mnemonic}
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" onChange={e => setSaved(e.target.checked)} className="accent-indigo-600" />
            <span className="text-sm text-gray-700">I have saved my mnemonic phrase securely</span>
          </label>
          <NeonButton disabled={!saved} className="w-full justify-center" onClick={handleContinue}>
            Continue to Dashboard
          </NeonButton>
        </div>
      </Modal>
    </>
  );
}
