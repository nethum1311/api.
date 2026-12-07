import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { Copy, RefreshCw, Key, Activity, Shield, Zap, ChevronRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';

export default function Dashboard() {
  const { data: session } = useSession();
  const [copied, setCopied] = useState(false);
  const [user, setUser] = useState({
    name: 'Ap19',
    email: 'nethumy94@gmail.com',
    apiKey: 'Sasa_Dev_Api_df97cd72da03b2069c369e1d959514fe4c1c960d',
    requestsLeft: 496,
    totalRequests: 20,
    plan: 'Free'
  });

  useEffect(() => {
    if (session) {
      setUser(prev => ({ ...prev, name: session.user.name, email: session.user.email }));
    }
  }, [session]);

  const copyKey = () => {
    navigator.clipboard.writeText(user.apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans pb-20">
      <Navbar />
      
      <main className="pt-28 px-4 max-w-4xl mx-auto space-y-6">
        
        {/* User Profile Card */}
        <div className="bg-[#0f0f11] border border-gray-800 p-6 rounded-3xl">
          <div className="w-16 h-16 bg-purple-600 rounded-2xl flex items-center justify-center text-2xl font-bold mb-4 shadow-[0_0_20px_rgba(147,51,234,0.3)]">
            {user.name.charAt(0)}
          </div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            {user.name} <CheckCircle2 size={20} className="text-red-500" />
          </h1>
          <p className="text-gray-400 text-sm mb-6">{user.email}</p>
          
          <div className="flex items-center gap-3">
            <span className="bg-gray-800 text-gray-300 text-xs font-semibold px-3 py-1.5 rounded-lg border border-gray-700">GOOGLE</span>
            <button className="bg-[#050505] border border-gray-800 text-gray-300 text-sm font-medium px-4 py-1.5 rounded-lg hover:bg-[#111] transition-colors">
              [→ Sign out
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          <button className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap">Profile</button>
          <button className="bg-[#0f0f11] border border-gray-800 text-gray-400 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap flex items-center gap-2"><Activity size={14}/> API Usage</button>
          <button className="bg-[#0f0f11] border border-gray-800 text-gray-400 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap flex items-center gap-2"><span className="font-mono">{'>_'}</span> API Playground</button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-[#0f0f11] border border-gray-800 p-5 rounded-2xl">
            <Key className="text-red-500 mb-3" size={20}/>
            <p className="text-gray-500 text-xs mb-1">API Key</p>
            <h3 className="text-xl font-bold">Active</h3>
          </div>
          <div className="bg-[#0f0f11] border border-gray-800 p-5 rounded-2xl">
            <Activity className="text-red-500 mb-3" size={20}/>
            <p className="text-gray-500 text-xs mb-1">Requests Left</p>
            <h3 className="text-xl font-bold">{user.requestsLeft}</h3>
          </div>
          <div className="bg-[#0f0f11] border border-gray-800 p-5 rounded-2xl">
            <Shield className="text-blue-500 mb-3" size={20}/>
            <p className="text-gray-500 text-xs mb-1">Total Requests</p>
            <h3 className="text-xl font-bold">{user.totalRequests}</h3>
          </div>
          <div className="bg-[#0f0f11] border border-gray-800 p-5 rounded-2xl">
            <Zap className="text-green-500 mb-3" size={20}/>
            <p className="text-gray-500 text-xs mb-1">Plan</p>
            <h3 className="text-xl font-bold">{user.plan}</h3>
          </div>
        </div>

        {/* Trial Expired Alert */}
        <div className="bg-[#0f0f11] border border-red-900/50 p-6 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-red-600"></div>
          <h3 className="font-bold text-lg mb-1">Free Trial Expired</h3>
          <p className="text-gray-400 text-sm mb-4">Your free trial has ended. Upgrade to Pro to keep using the APIs.</p>
          <Link href="/pricing" className="bg-red-600 hover:bg-red-500 text-white text-sm font-semibold py-2.5 px-6 rounded-lg inline-flex items-center gap-2 transition-colors">
            <Zap size={16}/> Upgrade to Pro
          </Link>
        </div>

        {/* API Key Section */}
        <div className="bg-[#0f0f11] border border-gray-800 p-6 rounded-2xl">
          <h3 className="font-bold text-lg mb-1">Your API Key</h3>
          <p className="text-gray-400 text-sm mb-4">Use this key as the <code className="text-red-400 bg-red-500/10 px-1 rounded">apikey</code> parameter in every request. Never share it.</p>
          
          <div className="flex gap-3 mb-4">
            <button onClick={copyKey} className="bg-[#1a1a1a] hover:bg-[#222] border border-gray-700 text-white text-sm font-medium py-2 px-4 rounded-lg flex items-center gap-2 transition-colors">
              {copied ? <CheckCircle2 size={16} className="text-green-500"/> : <Copy size={16} />} Copy Key
            </button>
            <button className="bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/30 text-sm font-medium py-2 px-4 rounded-lg flex items-center gap-2 transition-colors">
              <RefreshCw size={16} /> Rotate Key
            </button>
          </div>

          <div className="bg-[#050505] border border-gray-800 p-4 rounded-xl font-mono text-sm text-red-400 break-all">
            {user.apiKey}
          </div>
          
          <p className="text-gray-500 text-xs mt-3 flex items-start gap-2">
            <AlertCircle size={14} className="mt-0.5 shrink-0"/> 
            Rotating sends a notification email to {user.email} and invalidates the old key immediately.
          </p>
        </div>

        {/* Code Snippet Section */}
        <div className="bg-[#0f0f11] border border-gray-800 p-6 rounded-2xl">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><span className="text-red-500 font-mono">{'>_'}</span> Quick Start</h3>
          
          <div className="flex gap-2 mb-4">
            <span className="bg-[#1a1a1a] text-gray-300 text-xs px-3 py-1.5 rounded-lg border border-gray-700">Official SDK (Node.js + Python)</span>
          </div>

          <div className="bg-[#050505] border border-gray-800 p-4 rounded-xl font-mono text-xs text-gray-300 overflow-x-auto">
            <pre><code>{`# Replace YOUR_API_KEY with your key
curl "https://sasa-dev-api.xyz/api/facebook2?apiKey=YOUR_API_KEY"

# In JavaScript
fetch("https://sasa-dev-api.xyz/api/facebook2?apiKey=YOUR_API_KEY")
  .then(r => r.json())
  .then(data => console.log(data));`}</code></pre>
          </div>
        </div>

        {/* Recent Requests */}
        <div className="bg-[#0f0f11] border border-gray-800 p-6 rounded-2xl">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Activity size={18} className="text-red-500"/> Recent Requests</h3>
          
          <div className="space-y-2">
            {[
              '/api/modapk/search (sandbox test)',
              '/api/phub?apiKey=Sasa_Dev_Api_...',
              '/api/phub?apiKey=Sasa_Dev_Api_...',
              '/api/fitgirl/search?apiKey=Sas...',
              '/api/usersdrive?apiKey=Sasa_De...'
            ].map((req, i) => (
              <div key={i} className="bg-[#050505] border border-gray-800 p-3 rounded-xl flex justify-between items-center">
                <code className="text-sm text-gray-300 truncate mr-4">{req}</code>
                <button className="bg-red-500/10 text-red-500 border border-red-500/20 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 hover:bg-red-500/20 transition-colors whitespace-nowrap">
                  <RefreshCw size={12}/> Replay
                </button>
              </div>
            ))}
          </div>
        </div>

      </main>
    </div>
  );
}
