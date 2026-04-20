import { useAuthStore } from '../stores/authStore';
import { useNavigate } from 'react-router-dom';

export function useAuth() {
  const store = useAuthStore();
  const navigate = useNavigate();

  const loginAndRedirect = async (email, password) => {
    try {
      const user = await store.login(email, password);
      const dashboards = { student: '/student/dashboard', tpo: '/tpo/dashboard', company: '/company/dashboard', admin: '/admin/settings' };
      navigate(dashboards[user.role] || '/login');
    } catch {
      // toast already shown by API interceptor
    }
  };

  return { ...store, loginAndRedirect };
}
