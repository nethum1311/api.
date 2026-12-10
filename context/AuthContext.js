import { createContext, useContext } from 'react';
import axios from 'axios';
import useSWR from 'swr';

const AuthContext = createContext();
const fetcher = (url) => axios.get(url, { headers: { 'Cache-Control': 'no-cache' } }).then((res) => res.data);

export function AuthProvider({ children }) {
  const { data, error, mutate, isLoading } = useSWR('/api/auth/me', fetcher, {
    refreshInterval: 5000,
    revalidateOnFocus: true,
    shouldRetryOnError: false,
  });

  // 401/404 ආවොත් පරණ data තියාගන්නේ නෑ - user logout වෙලා කියලා ගන්නවා
  const status = error?.response?.status;
  const loggedOut = status === 401 || status === 404;
  const user = loggedOut ? null : data || null;
  const loading = isLoading && !data && !error;

  const logout = async () => {
    try { await axios.post('/api/auth/logout'); } catch (e) {}
    await mutate(undefined, { revalidate: false });
    // Full reload එකක් - පරණ user cache එක සම්පූර්ණයෙන්ම යනවා
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ user, setUser: mutate, loading, logout, mutate }}>
      {children}
    </AuthContext.Provider>
  );
}
export const useAuth = () => useContext(AuthContext);
