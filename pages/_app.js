import { useEffect, useState } from 'react';
import '../styles/globals.css';
import { AuthProvider } from '../context/AuthContext';

export default function MyApp({ Component, pageProps }) {
  const [initialLoading, setInitialLoading] = useState(true);
  useEffect(() => { setTimeout(() => setInitialLoading(false), 1000); }, []);

  if (initialLoading) return (
    <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center">
      <div className="w-20 h-20 bg-red-600 rounded-2xl animate-pulse shadow-[0_0_30px_rgba(220,38,38,0.5)]"></div>
      <h2 className="text-white text-xl font-bold mt-6">SHAGGY API</h2>
    </div>
  );

  return <AuthProvider><Component {...pageProps} /></AuthProvider>;
}
