import { Menu } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ toggleSidebar }) {
  const { user } = useAuth();

  return (
    <nav className="lg:hidden fixed top-0 w-full z-30 bg-[#050505]/80 backdrop-blur-md border-b border-white/5 h-16 flex items-center justify-between px-4">
      <div className="flex items-center gap-3">
        <button onClick={toggleSidebar} className="text-gray-400 btn-press"><Menu size={24} /></button>
        <Link href="/" className="text-lg font-bold text-white">SHAGGY<span className="text-red-500">API</span></Link>
      </div>
      {user && (
        <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center font-bold text-sm">
          {user.username?.charAt(0).toUpperCase()}
        </div>
      )}
    </nav>
  );
}
