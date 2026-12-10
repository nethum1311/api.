import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from 'next/router';
import useSWR from 'swr';

const AuthContext = createContext();
const fetcher = (url) => axios.get(url).then(res => res.data);

export function AuthProvider({ children }) {
  const { data: user, error, mutate } = useSWR('/api/auth/me', fetcher, { 
    refreshInterval: 5000,
    revalidateOnFocus: false 
  });
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // user ආවත්, error එකක් ආවත් ලෝඩින් එක නවත්තනවා (හිරවෙන්නේ නෑ)
    if (user || error) {
      setLoading(false);
    }
  }, [user, error]);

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
