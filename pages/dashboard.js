import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { Copy, RefreshCw, Key, Activity, Shield, Zap, CheckCircle2, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function Dashboard() {
  const [copied, setCopied] = useState(false);
  const [user, setUser] = useState({ name: 'User', email: 'user@shaggytech.online', apiKey: 'shaggy_xxxxxxxxx', requestsLeft: 150, plan: 'Free' });

  useEffect(() => {
    const savedUser = localStorage.getItem('shaggy_user');
    if (savedUser) {
      const parsed = JSON.parse(savedUser);
      setUser({
        name: parsed.username || 'User',
        email: parsed.email || 'user@shaggytech.online',
        apiKey: parsed.apiKey || 'shaggy_xxxxxxxxx',
        requestsLeft: parsed.requestsRemaining || 150,
        plan: 'Free'
      });
    }
  }, []);

  const copyKey = () => {
    navigator.clipboard.writeText(user.apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans pb-20 relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-[-10%] right-[-5%] w-[400px] h-[400px] bg-red-600/10 rounded-full blur-[100px] animate-slow-float pointer-events-none"></div>
      
      <Navbar />
      
      <main className="pt-32 px-4 max-w-4xl mx-auto space-y-6 relative z-10">
        
        {/* User Profile Card */}
        <div className="glass-panel p-8 rounded-3xl relative overflow-hidden">
          <div className="w-20 h-20 bg-gradient-to-br from-red-600 to-red-900 rounded-2xl flex items-center justify-center text-3xl font-bold mb-6 shadow-[0_0_25px_rgba(220,38,38,0.4)] animate-glow">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <h1 className="text-3xl font-bold flex items-center gap-2 mb-2">
            {user.name} <CheckCircle2 size={24} className="text-red-500" />
          </h1>
          <p className="text-gray-400 text-sm mb-8">{user.email}</p>
          
          <div className="flex items-center gap-4">
            <span className="bg-white/5 text-gray-300 text-xs font-bold tracking-widest px-4 py-2 rounded-lg border border-white/10">GOOGLE USER</span>
            <button onClick={() => { localStorage.clear(); window.location.href = '/login'; }} className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium px-5 py-2 rounded-lg hover:bg-red-500/20 transition-all duration-300">
              [→ Sign out
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          {[
            { icon: Key, label: 'API Key', val: 'Active', color: 'text-red-500' },
            { icon: Activity, label: 'Requests Left', val: user.requestsLeft, color: 'text-red-500' },
            { icon: Shield, label: 'Account Status', val: 'Verified', color: 'text-blue-500' },
            { icon: Zap, label: 'Plan', val: user.plan, color: 'text-green-500' },
          ].map((stat, i) => (
            <div key={i} className="glass-panel p-6 rounded-2xl hover:bg-white/5 transition-colors duration-500">
              <stat.icon className={`${stat.color} mb-4`} size={24}/>
              <p className="text-gray-500 text-xs font-medium tracking-wide mb-1">{stat.label}</p>
              <h3 className="text-2xl font-bold">{stat.val}</h3>
            </div>
          ))}
        </div>

        {/* API Key Section */}
        <div className="glass-panel p-8 rounded-3xl">
          <h3 className="font-bold text-xl mb-2">Your API Key</h3>
          <p className="text-gray-400 text-sm mb-6">Use this key as the <code className="text-red-400 bg-red-500/10 px-2 py-1 rounded">api_key</code> parameter in every request. Never share it.</p>
          
          <div className="flex flex-wrap gap-3 mb-6">
            <button onClick={copyKey} className="bg-white/5 hover:bg-white/10 border border-white/10 text-white text-sm font-bold py-2.5 px-6 rounded-xl flex items-center gap-2 transition-all duration-300">
              {copied ? <CheckCircle2 size={16} className="text-green-500"/> : <Copy size={16} />} Copy Key
            </button>
            <button className="bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/30 text-sm font-bold py-2.5 px-6 rounded-xl flex items-center gap-2 transition-all duration-300">
              <RefreshCw size={16} /> Rotate Key
            </button>
          </div>

          <div className="bg-black/60 border border-white/5 p-5 rounded-xl font-mono text-sm text-red-400 break-all shadow-inner">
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
                <button className="bg-red-500/10 text-red-500 border border-red-500/20 px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 hover:bg-red-500/20 transition-colors whitespace-nowrap">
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
