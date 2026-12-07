import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { Copy, RefreshCw, Key, Activity, Shield, Zap, CheckCircle2, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'next/router';

export default function Dashboard() {
  const { user, loading, logout } = useAuth();
  const [copied, setCopied] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const router = useRouter();

  // ලොග් වෙලා නැත්නම් ලොගින් පේජ් එකට යවනවා
  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  const copyKey = () => {
    if (!user) return;
    navigator.clipboard.writeText(user.apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // ලෝඩ් වෙනකම් ලස්සන ස්පිනර් එකක් පෙන්නනවා (කළු පාට වෙනුවට)
  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <Loader2 className="animate-spin text-red-500" size={48} />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans pb-20 relative overflow-hidden flex">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <Navbar toggleSidebar={() => setIsSidebarOpen(true)} />
      
      <div className="flex-1 lg:ml-[280px] w-full pt-16 lg:pt-0">
        <main className="p-4 md:p-10 max-w-4xl mx-auto space-y-6 relative z-10">
          
          <div className="glass-panel p-8 rounded-3xl relative overflow-hidden">
            <div className="w-20 h-20 bg-gradient-to-br from-red-600 to-red-900 rounded-2xl flex items-center justify-center text-3xl font-bold mb-6 shadow-[0_0_25px_rgba(220,38,38,0.4)] animate-glow">
              {user.username?.charAt(0).toUpperCase()}
            </div>
            <h1 className="text-3xl font-bold flex items-center gap-2 mb-2">
              {user.username} <CheckCircle2 size={24} className="text-red-500" />
            </h1>
            <p className="text-gray-400 text-sm mb-8">{user.email}</p>
            
            <div className="flex items-center gap-4">
              <span className="bg-white/5 text-gray-300 text-xs font-bold tracking-widest px-4 py-2 rounded-lg border border-white/10">VERIFIED USER</span>
              <button onClick={logout} className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-bold px-5 py-2 rounded-lg hover:bg-red-500/20 transition-all btn-press">
                Sign out
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: Key, label: 'API Key', val: 'Active', color: 'text-red-500' },
              { icon: Activity, label: 'Requests Left', val: user.requestsRemaining, color: 'text-red-500' },
              { icon: Shield, label: 'Account Status', val: 'Verified', color: 'text-blue-500' },
              { icon: Zap, label: 'Plan', val: 'Free', color: 'text-green-500' },
            ].map((stat, i) => (
              <div key={i} className="glass-panel p-6 rounded-2xl hover:bg-white/5 transition-colors duration-300 btn-press cursor-pointer">
                <stat.icon className={`${stat.color} mb-4`} size={24}/>
                <p className="text-gray-500 text-xs font-bold tracking-wide mb-1 uppercase">{stat.label}</p>
                <h3 className="text-2xl font-bold">{stat.val}</h3>
              </div>
            ))}
          </div>

          <div className="glass-panel p-8 rounded-3xl border border-red-500/10">
            <h3 className="font-bold text-xl mb-2">Your API Key</h3>
            <p className="text-gray-400 text-sm mb-6">Use this key as the <code className="text-red-400 bg-red-500/10 px-2 py-1 rounded">api_key</code> parameter in every request.</p>
            
            <div className="flex flex-wrap gap-3 mb-6">
              <button onClick={copyKey} className="bg-white/10 hover:bg-white/20 border border-white/10 text-white text-sm font-bold py-3 px-6 rounded-xl flex items-center gap-2 btn-press">
                {copied ? <CheckCircle2 size={16} className="text-green-500"/> : <Copy size={16} />} Copy Key
              </button>
              <button className="bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/30 text-sm font-bold py-3 px-6 rounded-xl flex items-center gap-2 btn-press">
                <RefreshCw size={16} /> Rotate Key
              </button>
            </div>

            <div className="bg-black/60 backdrop-blur-xl border border-white/10 p-5 rounded-2xl font-mono text-sm text-red-400 break-all shadow-inner relative overflow-hidden group">
              {user.apiKey}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
