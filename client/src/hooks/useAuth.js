import { useAuthStore } from '../stores/authStore';
import { useNavigate } from 'react-router-dom';

export function useAuth() {
  const store = useAuthStore();
  const navigate = useNavigate();

  const loginAndRedirect = async (email, password) => {
    const user = await store.login(email, password);
    if (user.role === 'student') navigate('/student/dashboard');
    else if (user.role === 'tpo') navigate('/tpo/dashboard');
    else navigate('/admin/settings');
  };

  return { ...store, loginAndRedirect };
}
