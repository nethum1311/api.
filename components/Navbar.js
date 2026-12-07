import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { Menu } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Navbar() {
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [localUser, setLocalUser] = useState(null);

  // ලොග් වෙලා ඉන්නවද බලනවා (Google හෝ Custom)
  useEffect(() => {
    const savedUser = localStorage.getItem('shaggy_user');
    if (savedUser) setLocalUser(JSON.parse(savedUser));
  }, []);

  const currentUser = session?.user || localUser;

  return (
    <nav className="fixed top-0 w-full z-50 glass-nav">
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
        
        {/* ලස්සන SVG ලෝගෝ එක */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative w-10 h-10 flex items-center justify-center bg-gradient-to-br from-red-600 to-red-900 rounded-xl shadow-[0_0_20px_rgba(220,38,38,0.5)] group-hover:scale-105 btn-press">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path>
            </svg>
            <div className="absolute -inset-1 bg-red-500 blur-md opacity-40 group-hover:opacity-70 transition duration-500 rounded-xl"></div>
          </div>
          <span className="text-xl font-extrabold text-white tracking-widest">
            SHAGGY<span className="text-red-500">API</span>
          </span>
        </Link>

        {/* මෙනු ලින්ක්ස් */}
        <div className="hidden md:flex gap-8 text-sm font-bold text-gray-400">
          <Link href="/" className="hover:text-white transition-colors duration-300">Home</Link>
          <Link href="/dashboard" className="hover:text-white transition-colors duration-300">Dashboard</Link>
          <Link href="/docs" className="hover:text-white transition-colors duration-300">Docs</Link>
          <Link href="/pricing" className="hover:text-white transition-colors duration-300">Pricing</Link>
        </div>

        <div className="flex items-center gap-4">
          {currentUser ? (
            <div className="flex items-center gap-3">
              <Link href="/dashboard" className="w-10 h-10 rounded-full bg-gradient-to-br from-red-600 to-red-900 flex items-center justify-center font-bold text-white shadow-lg border border-red-500/30 hover:scale-105 btn-press">
                {currentUser.name?.charAt(0).toUpperCase() || currentUser.username?.charAt(0).toUpperCase() || 'U'}
              </Link>
              <button onClick={() => { localStorage.clear(); signOut({ callbackUrl: '/login' }); }} className="hidden md:block text-sm font-bold text-gray-400 hover:text-red-500 transition-colors btn-press">
                Sign out
              </button>
            </div>
          ) : (
            <Link href="/login" className="bg-white/10 hover:bg-white/20 border border-white/10 text-white text-sm font-bold px-6 py-2.5 rounded-xl backdrop-blur-md transition-all btn-press">
              Login
            </Link>
          )}
          <button onClick={() => setIsOpen(!isOpen)} className="md:hidden text-gray-400 btn-press">
            <Menu size={24} />
          </button>
        </div>
      </div>
    </nav>
  );
}
