import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { NeonButton } from '../../components/ui/NeonButton';

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export default function Login() {
  const { loginAndRedirect } = useAuth();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    await loginAndRedirect(data.email, data.password);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-1">Welcome back</h2>
      <p className="text-sm text-gray-500 mb-6">Sign in to your placement portal</p>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Email address</label>
          <input
            {...register('email')}
            type="email"
            placeholder="you@college.edu"
            className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2.5 text-gray-900 placeholder-gray-400 text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
          {errors.email && <p className="text-red-600 text-xs mt-1">{errors.email.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
          <input
            {...register('password')}
            type="password"
            className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2.5 text-gray-900 text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
          {errors.password && <p className="text-red-600 text-xs mt-1">{errors.password.message}</p>}
        </div>
        <NeonButton type="submit" disabled={isSubmitting} className="w-full justify-center">
          {isSubmitting ? 'Signing in...' : 'Sign In'}
        </NeonButton>
      </form>
      <p className="text-center text-gray-500 text-sm mt-5">
        Don't have an account?{' '}
        <Link to="/register" className="text-indigo-600 hover:text-indigo-700 font-medium">Register</Link>
      </p>
      <div className="flex items-center justify-center gap-3 mt-3 pt-3 border-t border-gray-100">
        <Link to="/verify/record" className="text-xs text-gray-400 hover:text-indigo-600 transition-colors">Verify Record</Link>
        <span className="text-gray-300">·</span>
        <Link to="/verify/credential" className="text-xs text-gray-400 hover:text-indigo-600 transition-colors">Verify Credential</Link>
      </div>
    </div>
  );
}
