import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { Menu } from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="fixed top-0 w-full z-50 glass-nav">
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
        
        {/* Logo එක - පින්තූරයක් නැතත් SVG එකක් ලස්සනට පේනවා */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative w-10 h-10 flex items-center justify-center bg-gradient-to-br from-red-600 to-red-900 rounded-xl shadow-[0_0_20px_rgba(220,38,38,0.4)] group-hover:scale-105 transition-transform duration-500">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path>
            </svg>
            <div className="absolute -inset-1 bg-red-500 blur-md opacity-30 group-hover:opacity-60 transition duration-500 rounded-xl"></div>
          </div>
          <span className="text-xl font-extrabold text-white tracking-widest">
            SHAGGY<span className="text-red-500">API</span>
          </span>
        </Link>

        <div className="hidden md:flex gap-8 text-sm font-medium text-gray-400">
          <Link href="/" className="hover:text-white transition-colors duration-300 relative group">
            Home <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-red-500 transition-all duration-300 group-hover:w-full"></span>
          </Link>
          <Link href="/dashboard" className="hover:text-white transition-colors duration-300 relative group">
            Dashboard <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-red-500 transition-all duration-300 group-hover:w-full"></span>
          </Link>
          <Link href="/docs" className="hover:text-white transition-colors duration-300 relative group">
            Docs <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-red-500 transition-all duration-300 group-hover:w-full"></span>
          </Link>
          <Link href="/pricing" className="hover:text-white transition-colors duration-300 relative group">
            Pricing <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-red-500 transition-all duration-300 group-hover:w-full"></span>
          </Link>
        </div>

        <div className="flex items-center gap-4">
          {session ? (
            <div className="flex items-center gap-3">
              <Link href="/dashboard" className="w-10 h-10 rounded-full bg-gradient-to-br from-red-600 to-red-900 flex items-center justify-center font-bold text-white shadow-lg border border-red-500/30 hover:scale-105 transition-transform duration-300">
                {session.user.name?.charAt(0) || 'U'}
              </Link>
              <button onClick={() => signOut()} className="hidden md:block text-sm text-gray-400 hover:text-white transition-colors duration-300">Sign out</button>
            </div>
          ) : (
            <Link href="/login" className="bg-white/10 hover:bg-white/20 border border-white/10 text-white text-sm font-semibold px-6 py-2.5 rounded-xl backdrop-blur-md transition-all duration-500 shadow-[0_0_15px_rgba(255,255,255,0.05)]">
              Login
            </Link>
          )}
          <button onClick={() => setIsOpen(!isOpen)} className="md:hidden text-gray-400">
            <Menu size={24} />
          </button>
        </div>
      </div>
    </nav>
  );
}
