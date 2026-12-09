import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from 'next/router';
import useSWR from 'swr';

const AuthContext = createContext();
const fetcher = (url) => axios.get(url).then(res => res.data);

export function AuthProvider({ children }) {
  const { data: user, mutate } = useSWR('/api/auth/me', fetcher, { refreshInterval: 5000 });
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => { if (user !== undefined) setLoading(false); }, [user]);

  const logout = async () => {
    await axios.post('/api/auth/logout');
    mutate(null, false);
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user: user || null, setUser: mutate, loading, logout, mutate }}>
      {children}
    </AuthContext.Provider>
  );
}
export const useAuth = () => useContext(AuthContext);
