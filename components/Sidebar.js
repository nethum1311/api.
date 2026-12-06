import { Home, Book, Activity, Cpu, ShoppingBag, User, LogOut, Menu, X, Key, Zap } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/router';

export default function Sidebar({ isOpen, setIsOpen, user, onLogout }) {
  const router = useRouter();

  const navItems = [
    { name: 'Home', icon: Home, path: '/' },
    { name: 'API Docs', icon: Book, path: '/docs' },
    { name: 'Live Logs', icon: Activity, path: '/logs' },
    { name: 'Telemetry', icon: Cpu, path: '/telemetry' },
    { name: 'Request Shop', icon: ShoppingBag, path: '/shop' },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setIsOpen(false)} />
      )}

      {/* Sidebar */}
      <div className={`fixed top-0 left-0 h-full w-72 bg-[#0f0f13] border-r border-gray-800 z-50 transform transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 flex flex-col`}>
        
        {/* Logo Area */}
        <div className="p-6 border-b border-gray-800 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2 rounded-xl shadow-lg shadow-blue-500/20">
              <Zap size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-wide">SHAGGY API</h1>
              <p className="text-xs text-blue-400 font-mono">Developer Console</p>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="lg:hidden text-gray-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4 px-2">Navigation</p>
          {navItems.map((item) => {
            const isActive = router.pathname === item.path;
            return (
              <Link key={item.name} href={item.path} className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${isActive ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20' : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'}`}>
                <item.icon size={20} />
                <span className="font-medium">{item.name}</span>
                {item.name === 'Live Logs' && <span className="ml-auto text-xs bg-gray-800 px-2 py-1 rounded-md text-gray-300">804.1K</span>}
              </Link>
            );
          })}

          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mt-8 mb-4 px-2">Account</p>
          {user ? (
            <div className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-xl p-4 border border-gray-700">
              <div className="flex items-center gap-3 mb-3">
                <div className="bg-gray-700 p-2 rounded-full"><User size={18} /></div>
                <div>
                  <p className="text-white font-medium">{user.username}</p>
                  <p className="text-xs text-green-400">{user.requestsRemaining} req left</p>
                </div>
              </div>
              <button onClick={onLogout} className="w-full flex items-center justify-center gap-2 bg-red-500/10 text-red-400 py-2 rounded-lg hover:bg-red-500/20 transition text-sm">
                <LogOut size={16} /> Logout
              </button>
            </div>
          ) : (
            <Link href="/login" className="flex items-center justify-center gap-2 w-full bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-500 transition font-medium">
              <Key size={18} /> Login / Register
            </Link>
          )}
        </div>

        {/* Footer info */}
        <div className="p-4 border-t border-gray-800 text-center">
          <p className="text-xs text-gray-500">© 2026 Shaggy API</p>
        </div>
      </div>
    </>
  );
}
