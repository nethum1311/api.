import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { Copy, RefreshCw, Key, Activity, Shield, Zap, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // පේජ් එක ලෝඩ් වෙද්දී චෙක් කරනවා
    if (status === 'loading') return;

    const savedUser = localStorage.getItem('shaggy_user');
    
    if (session) {
      // Google ලොගින් නම්
      setUser({
        name: session.user.name,
        email: session.user.email,
        apiKey: session.user.apiKey || 'shaggy_xxxxxxxxx',
        requestsLeft: session.user.requests || 150,
      });
    } else if (savedUser) {
      // Custom ලොගින් නම්
      const parsed = JSON.parse(savedUser);
      setUser({
        name: parsed.username,
        email: parsed.email || 'user@shaggytech.online',
        apiKey: parsed.apiKey,
        requestsLeft: parsed.requestsRemaining,
      });
    } else {
      // කිසිම ලොගින් එකක් නැත්නම් විතරක් යවනවා
      router.push('/login');
    }
  }, [session, status, router]);

  const copyKey = () => {
    if (!user) return;
    navigator.clipboard.writeText(user.apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!user) return <div className="min-h-screen bg-[#050505]"></div>; // ලෝඩ් වෙනකම් හිස්ව තියන්න

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans pb-20 relative overflow-hidden">
      <div className="absolute top-[-10%] right-[-5%] w-[400px] h-[400px] bg-red-600/10 rounded-full blur-[100px] animate-slow-float pointer-events-none"></div>
      
      <Navbar />
      
      <main className="pt-32 px-4 max-w-4xl mx-auto space-y-6 relative z-10">
        
        {/* User Profile */}
        <div className="glass-panel p-8 rounded-3xl relative overflow-hidden">
          <div className="w-20 h-20 bg-gradient-to-br from-red-600 to-red-900 rounded-2xl flex items-center justify-center text-3xl font-bold mb-6 shadow-[0_0_25px_rgba(220,38,38,0.4)] animate-glow">
            {user.name?.charAt(0).toUpperCase()}
          </div>
          <h1 className="text-3xl font-bold flex items-center gap-2 mb-2">
            {user.name} <CheckCircle2 size={24} className="text-red-500" />
          </h1>
          <p className="text-gray-400 text-sm mb-8">{user.email}</p>
          
          <div className="flex items-center gap-4">
            <span className="bg-white/5 text-gray-300 text-xs font-bold tracking-widest px-4 py-2 rounded-lg border border-white/10">ACTIVE USER</span>
            <button onClick={() => { localStorage.clear(); window.location.href = '/login'; }} className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-bold px-5 py-2 rounded-lg hover:bg-red-500/20 transition-all btn-press">
              [→ Sign out
            </button>
          </div>
        </div>

        {/* Stats Grid (හැම එකක්ම Press වෙනවා) */}
        <div className="grid grid-cols-2 gap-4">
          {[
            { icon: Key, label: 'API Key', val: 'Active', color: 'text-red-500' },
            { icon: Activity, label: 'Requests Left', val: user.requestsLeft, color: 'text-red-500' },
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

        {/* API Key Section (Glass Look එක) */}
        <div className="glass-panel p-8 rounded-3xl border border-red-500/10">
          <h3 className="font-bold text-xl mb-2">Your API Key</h3>
          <p className="text-gray-400 text-sm mb-6">Use this key as the <code className="text-red-400 bg-red-500/10 px-2 py-1 rounded">api_key</code> parameter in every request. Never share it.</p>
          
          <div className="flex flex-wrap gap-3 mb-6">
            <button onClick={copyKey} className="bg-white/10 hover:bg-white/20 border border-white/10 text-white text-sm font-bold py-3 px-6 rounded-xl flex items-center gap-2 btn-press">
              {copied ? <CheckCircle2 size={16} className="text-green-500"/> : <Copy size={16} />} Copy Key
            </button>
            <button className="bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/30 text-sm font-bold py-3 px-6 rounded-xl flex items-center gap-2 btn-press">
              <RefreshCw size={16} /> Rotate Key
            </button>
          </div>

          {/* API KEY GLASS BOX */}
          <div className="bg-black/60 backdrop-blur-xl border border-white/10 p-5 rounded-2xl font-mono text-sm text-red-400 break-all shadow-inner relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            {user.apiKey}
          </div>
        </div>

        {/* Recent Requests */}
        <div className="glass-panel p-8 rounded-3xl">
          <h3 className="font-bold text-xl mb-6 flex items-center gap-2"><Activity size={20} className="text-red-500"/> Recent Requests</h3>
          <div className="space-y-3">
            {['/api/proxy/sinhalasub/search', '/api/proxy/api/facebook/dl', '/api/proxy/api/ytmp3'].map((req, i) => (
              <div key={i} className="bg-black/40 border border-white/5 p-4 rounded-xl flex justify-between items-center hover:bg-white/5 transition-colors duration-300">
                <code className="text-sm text-gray-300 truncate mr-4">{req}</code>
                <button className="bg-red-500/10 text-red-500 border border-red-500/20 px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 hover:bg-red-500/20 transition-colors whitespace-nowrap btn-press">
                  <RefreshCw size={14}/> Replay
                </button>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
