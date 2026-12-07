import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { LogOut, User } from 'lucide-react';

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="fixed top-0 w-full z-50 bg-black/40 backdrop-blur-xl border-b border-red-500/20">
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3">
          <img src="https://tmpfiles.org/dl/w0ABzW8qYjlu/img-20261207-wa0000.jpg" alt="Shaggy API" className="h-10 w-10 rounded-lg object-cover border border-red-500/50" />
          <div>
            <h1 className="text-xl font-extrabold text-white tracking-wider">SHAGGY<span className="text-red-500">API</span></h1>
          </div>
        </Link>

        {/* Links */}
        <div className="hidden md:flex gap-6 text-sm font-medium text-gray-300">
          <Link href="/docs" className="hover:text-red-400 transition-colors">API Docs</Link>
          <Link href="/shop" className="hover:text-red-400 transition-colors">Request Shop</Link>
          <Link href="/report" className="hover:text-red-400 transition-colors">Report Error</Link>
          <Link href="/terms" className="hover:text-red-400 transition-colors">Terms</Link>
        </div>

        {/* Auth Area */}
        <div className="flex items-center gap-4">
          {session ? (
            <div className="flex items-center gap-3">
              <Link href="/profile" className="flex items-center gap-2 bg-red-600/20 border border-red-500/50 px-4 py-2 rounded-full hover:bg-red-600/30 transition">
                <User size={16} className="text-red-400"/>
                <span className="text-sm font-bold text-white">{session.user.name}</span>
              </Link>
              <button onClick={() => signOut()} className="text-gray-400 hover:text-red-500 transition">
                <LogOut size={20} />
              </button>
            </div>
          ) : (
            <Link href="/login" className="bg-gradient-to-r from-red-700 to-red-500 text-white text-sm font-bold px-6 py-2.5 rounded-full shadow-[0_0_15px_rgba(239,68,68,0.5)] hover:shadow-[0_0_25px_rgba(239,68,68,0.7)] transition-all">
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
