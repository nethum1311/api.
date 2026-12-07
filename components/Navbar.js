import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { Menu } from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="fixed top-0 w-full z-50 bg-[#0a0a0a]/90 backdrop-blur-md border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className="bg-red-600 p-2 rounded-lg shadow-[0_0_15px_rgba(220,38,38,0.4)]">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path></svg>
          </div>
          <span className="text-xl font-bold text-white tracking-wide">SHAGGY<span className="text-red-500">API</span></span>
        </Link>

        <div className="hidden md:flex gap-8 text-sm font-medium text-gray-400">
          <Link href="/" className="hover:text-white transition">Home</Link>
          <Link href="/dashboard" className="hover:text-white transition">Dashboard</Link>
          <Link href="/pricing" className="hover:text-white transition">Pricing</Link>
          <Link href="/docs" className="hover:text-white transition">Docs</Link>
        </div>

        <div className="flex items-center gap-4">
          {session ? (
            <div className="flex items-center gap-3">
              <Link href="/dashboard" className="w-9 h-9 rounded-full bg-red-600 flex items-center justify-center font-bold text-white shadow-[0_0_10px_rgba(220,38,38,0.5)]">
                {session.user.name?.charAt(0) || 'A'}
              </Link>
              <button onClick={() => signOut()} className="hidden md:block text-sm text-gray-400 hover:text-white">Sign out</button>
            </div>
          ) : (
            <Link href="/login" className="bg-red-600 hover:bg-red-500 text-white text-sm font-semibold px-6 py-2.5 rounded-lg transition-all">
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
