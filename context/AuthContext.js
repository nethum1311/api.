import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from 'next/router';
import useSWR from 'swr';

const AuthContext = createContext();

const fetcher = (url) => axios.get(url).then(res => res.data);

export function AuthProvider({ children }) {
  // තත්පර 3න් 3ට කුකී එකෙන් අලුත්ම ඩේටා ගන්නවා
  const { data: user, error, mutate } = useSWR('/api/auth/me', fetcher, {
    refreshInterval: 3000, 
    revalidateOnFocus: true,
  });
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (user || error) setLoading(false);
  }, [user, error]);

  const logout = async () => {
    await axios.post('/api/auth/logout');
    mutate(null, false); // ලොග් අවුට් වුණාම ක්ලියර් කරනවා
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user: user || null, setUser: mutate, loading, logout, mutate }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
