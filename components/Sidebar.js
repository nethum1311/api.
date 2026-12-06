import { Home, Book, Activity, Cpu, ShoppingBag, User, LogOut, X, Key, Zap, UserCircle } from 'lucide-react';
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
    { name: 'Profile', icon: UserCircle, path: '/profile' }, // අලුතෙන් එකතු කළා
  ];

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setIsOpen(false)} />}
      <div className={`fixed top-0 left-0 h-full w-[280px] bg-[#0a0a0c] border-r border-gray-800 z-50 transform transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 flex flex-col`}>
        
        <div className="p-6 border-b border-gray-800 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2 rounded-xl shadow-lg shadow-blue-500/20">
              <Zap size={22} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white tracking-wide">SHAGGY API</h1>
              <p className="text-[10px] text-blue-400 font-mono tracking-wider">DEVELOPER CONSOLE</p>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="lg:hidden text-gray-400 hover:text-white"><X size={20} /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-1">
          <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3 px-2 mt-4">Navigation</p>
          {navItems.map((item) => {
            const isActive = router.pathname === item.path;
            return (
              <Link key={item.name} href={item.path} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20' : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200'}`}>
                <item.icon size={18} />
                <span className="font-medium text-sm">{item.name}</span>
                {item.name === 'Live Logs' && <span className="ml-auto text-[10px] bg-gray-800 px-2 py-1 rounded-md text-gray-300 border border-gray-700">Live</span>}
              </Link>
            );
          })}

          <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-8 mb-3 px-2">Account</p>
          {user ? (
            <div className="bg-[#121216] rounded-xl p-4 border border-gray-800">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-gray-800 p-2 rounded-full border border-gray-700"><User size={16} className="text-gray-300"/></div>
                <div>
                  <p className="text-white font-medium text-sm">{user.username}</p>
                  <p className="text-xs text-green-400">{user.requestsRemaining} req remaining</p>
                </div>
              </div>
              <button onClick={onLogout} className="w-full flex items-center justify-center gap-2 bg-red-500/10 text-red-400 py-2 rounded-lg hover:bg-red-500/20 transition text-xs font-semibold">
                <LogOut size={14} /> Logout
              </button>
            </div>
          ) : (
            <Link href="/login" className="flex items-center justify-center gap-2 w-full bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-500 transition font-medium text-sm">
              <Key size={16} /> Login / Register
            </Link>
          )}
        </div>
      </div>
    </>
  );
}
