import Link from 'next/link';
import { useRouter } from 'next/router';
import { Home, Book, Activity, Cpu, ShoppingBag, LogOut, X, Shield, LogIn, AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ isOpen, setIsOpen }) {
  const router = useRouter();
  const { user, loading, logout } = useAuth();

  const navItems = [
    { name: 'Dashboard', icon: Home, path: '/dashboard' },
    { name: 'API Docs', icon: Book, path: '/docs' },
    { name: 'Live Logs', icon: Activity, path: '/logs' },
    { name: 'Telemetry', icon: Cpu, path: '/telemetry' },
    { name: 'Request Shop', icon: ShoppingBag, path: '/pricing' },
    { name: 'Report Error', icon: AlertTriangle, path: '/report' }, // අලුත් ලින්ක් එක
  ];

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm" onClick={() => setIsOpen(false)} />
      )}

      <div className={`fixed top-0 left-0 h-full w-[280px] glass-panel border-r border-white/5 z-50 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 flex flex-col`}>
        
        <div className="p-6 flex items-center justify-between border-b border-white/5">
          <Link href="/" className="flex items-center gap-3 btn-press">
            <div className="w-10 h-10 flex items-center justify-center bg-gradient-to-br from-red-600 to-red-900 rounded-xl shadow-[0_0_20px_rgba(220,38,38,0.5)]">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path>
              </svg>
            </div>
            <span className="text-xl font-extrabold text-white tracking-widest">SHAGGY<span className="text-red-500">API</span></span>
          </Link>
          <button onClick={() => setIsOpen(false)} className="lg:hidden text-gray-400 btn-press"><X size={24}/></button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2 mt-4 custom-scrollbar">
          {navItems.map((item) => {
            const isActive = router.pathname === item.path;
            return (
              <Link key={item.name} href={item.path} onClick={() => setIsOpen(false)} className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 ${isActive ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'text-gray-400 hover:bg-white/5 hover:text-white'} btn-press`}>
                <item.icon size={20} />
                <span className="font-semibold text-sm">{item.name}</span>
              </Link>
            );
          })}

          {user && user.email === 'ytshaggy04@gmail.com' && (
            <Link href="/admin" onClick={() => setIsOpen(false)} className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 ${router.pathname === '/admin' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'text-gray-400 hover:bg-white/5 hover:text-white'} btn-press mt-2 border-t border-white/5 pt-4`}>
              <Shield size={20} />
              <span className="font-semibold text-sm">Admin Panel</span>
            </Link>
          )}
        </div>

        <div className="p-4 border-t border-white/5">
          {loading ? (
            <div className="text-center text-gray-500 text-sm">Checking login...</div>
          ) : user ? (
            <div className="bg-black/40 border border-white/5 p-4 rounded-xl">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-600 to-red-900 flex items-center justify-center font-bold text-white">
                  {user.username?.charAt(0).toUpperCase()}
                </div>
                <div className="overflow-hidden">
                  <p className="text-white font-bold text-sm truncate">{user.username}</p>
                  <p className="text-xs text-green-400">{user.requestsRemaining} req left</p>
                </div>
              </div>
              <button onClick={logout} className="w-full flex items-center justify-center gap-2 bg-red-500/10 text-red-400 py-2 rounded-lg hover:bg-red-500/20 transition-colors btn-press text-xs font-bold">
                <LogOut size={14} /> Sign out
              </button>
            </div>
          ) : (
            <Link href="/login" className="flex items-center justify-center gap-2 w-full bg-red-600 hover:bg-red-500 text-white py-3 rounded-xl font-bold btn-press transition-colors shadow-[0_0_15px_rgba(220,38,38,0.3)]">
              <LogIn size={18} /> Login
            </Link>
          )}
        </div>
      </div>
    </>
  );
}
