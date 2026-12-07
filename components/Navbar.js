import Link from 'next/link';
import { Menu } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';

export default function Navbar() {
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    // සයිට් එක ලෝඩ් වෙද්දී කුකී එකෙන් යූසර් ව බලනවා
    axios.get('/api/auth/me')
      .then(res => setUser(res.data))
      .catch(() => setUser(null));
  }, [router.pathname]); // පේජ් එක මාරු වෙද්දී ආයේ චෙක් කරනවා

  const handleLogout = async () => {
    await axios.post('/api/auth/logout');
    setUser(null);
    router.push('/login');
  };

  return (
    <nav className="fixed top-0 w-full z-50 glass-nav">
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
        
        <Link href="/" className="flex items-center gap-3 group btn-press">
          <div className="relative w-10 h-10 flex items-center justify-center bg-gradient-to-br from-red-600 to-red-900 rounded-xl shadow-[0_0_20px_rgba(220,38,38,0.5)]">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path>
            </svg>
          </div>
          <span className="text-xl font-extrabold text-white tracking-widest">SHAGGY<span className="text-red-500">API</span></span>
        </Link>

        <div className="hidden md:flex gap-8 text-sm font-bold text-gray-400">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          <Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link>
          <Link href="/docs" className="hover:text-white transition-colors">Docs</Link>
          <Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link>
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-3">
              <Link href="/dashboard" className="w-10 h-10 rounded-full bg-gradient-to-br from-red-600 to-red-900 flex items-center justify-center font-bold text-white shadow-lg border border-red-500/30 hover:scale-105 btn-press">
                {user.username?.charAt(0).toUpperCase() || 'U'}
              </Link>
              <button onClick={handleLogout} className="hidden md:block text-sm font-bold text-gray-400 hover:text-red-500 transition-colors btn-press">
                Sign out
              </button>
            </div>
          ) : (
            <Link href="/login" className="bg-white/10 hover:bg-white/20 border border-white/10 text-white text-sm font-bold px-6 py-2.5 rounded-xl backdrop-blur-md transition-all btn-press">
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
