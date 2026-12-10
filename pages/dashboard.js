import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { Copy, CheckCircle2, Key, Activity, Shield, Zap, RefreshCw, Book, Gift, ShoppingBag, Loader2 } from 'lucide-react';
import axios from 'axios';
import Link from 'next/link';

export default function Dashboard() {
  const { user, loading, mutate } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [rotating, setRotating] = useState(false);
  const router = useRouter();
  const { toast, confirm } = useToast();

  // ලොග් වෙලා නැත්නම් ලොගින් පේජ් එකට යවනවා
  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex justify-center items-center">
        <Loader2 className="animate-spin text-red-500" size={48} />
      </div>
    );
  }

  if (!user) return null;

  const copyKey = () => {
    navigator.clipboard.writeText(user.apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const rotateKey = async () => {
    if (!(await confirm({ title: 'Rotate API key?', message: 'Your old API key will stop working immediately.', confirmText: 'Rotate', danger: true }))) return;
    setRotating(true);
    try {
      await axios.post('/api/auth/rotate-key');
      await mutate(); // අලුත් ඩේටා ගන්නවා
      toast.success('Your new API key is ready.', 'Key rotated');
    } catch (error) {
      toast.error('Failed to rotate key.');
    }
    setRotating(false);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans flex">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <Navbar toggleSidebar={() => setIsSidebarOpen(true)} />
      
      <div className="flex-1 lg:ml-[280px] w-full pt-16 lg:pt-0 p-4 md:p-10 relative">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-red-600/5 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="max-w-5xl mx-auto space-y-6 relative z-10">
          
          <div className="flex justify-between items-end">
            <div>
              <h1 className="text-3xl font-bold mb-1">Dashboard</h1>
              <p className="text-gray-400 text-sm">Overview of your API account.</p>
            </div>
            {user.role === 'admin' && (
              <Link href="/admin" className="bg-red-600/20 text-red-400 border border-red-500/30 px-4 py-2 rounded-xl text-sm font-bold btn-press">
                Admin Panel
              </Link>
            )}
          </div>

          <div className="glass-panel p-6 md:p-8 rounded-3xl border border-white/5 relative overflow-hidden">
            <div className="flex items-center gap-5 relative z-10">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-red-600 to-red-900 flex items-center justify-center text-3xl font-black shadow-[0_0_20px_rgba(220,38,38,0.4)]">
                {user.username.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  {user.username} <CheckCircle2 size={20} className="text-red-500" />
                </h2>
                <p className="text-gray-400 text-sm">{user.email}</p>
                <div className="flex gap-2 mt-2">
                   <span className="bg-white/5 border border-white/10 text-xs px-2 py-1 rounded-lg text-gray-300">
                     {user.role === 'admin' ? 'Administrator' : 'Developer Account'}
                   </span>
                   <span className={`text-xs px-2 py-1 rounded-lg border ${user.isActive ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                     {user.isActive ? 'Active' : 'Inactive'}
                   </span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-panel p-6 rounded-2xl border border-white/5 flex items-center gap-4">
              <div className="bg-red-500/10 p-3 rounded-xl"><Activity className="text-red-500" size={24}/></div>
              <div>
                <p className="text-gray-400 text-sm mb-1">Requests Left</p>
                <h3 className="text-3xl font-bold text-white">{user.requestsRemaining}</h3>
              </div>
            </div>
            <div className="glass-panel p-6 rounded-2xl border border-white/5 flex items-center gap-4">
              <div className="bg-blue-500/10 p-3 rounded-xl"><Shield className="text-blue-500" size={24}/></div>
              <div>
                <p className="text-gray-400 text-sm mb-1">Account Level</p>
                <h3 className="text-3xl font-bold text-white capitalize">{user.level || 'Normal'}</h3>
              </div>
            </div>
            <div className="glass-panel p-6 rounded-2xl border border-white/5 flex items-center gap-4">
              <div className="bg-yellow-500/10 p-3 rounded-xl"><Zap className="text-yellow-500" size={24}/></div>
              <div>
                <p className="text-gray-400 text-sm mb-1">Current Plan</p>
                <h3 className="text-3xl font-bold text-white">Free</h3>
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 md:p-8 rounded-3xl border border-red-500/20">
            <h3 className="text-xl font-bold mb-2 flex items-center gap-2"><Key size={20} className="text-red-500"/> Your API Key</h3>
            <p className="text-gray-400 text-sm mb-6">Use this key as the <code className="text-red-400 bg-red-500/10 px-2 py-1 rounded">api_key</code> parameter in every request. Never share it.</p>
            
            <div className="flex flex-col md:flex-row gap-4 mb-4">
              <div className="flex-1 bg-black/60 border border-white/10 p-4 rounded-xl font-mono text-sm text-cyan-400 break-all flex items-center justify-between">
                {user.apiKey}
              </div>
              <div className="flex gap-3">
                <button onClick={copyKey} className="bg-white/10 hover:bg-white/20 border border-white/10 text-white font-bold py-3 px-6 rounded-xl flex items-center gap-2 btn-press">
                  {copied ? <CheckCircle2 size={18} className="text-green-500"/> : <Copy size={18} />} Copy
                </button>
                <button onClick={rotateKey} disabled={rotating} className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 font-bold py-3 px-6 rounded-xl flex items-center gap-2 btn-press disabled:opacity-50">
                  {rotating ? <RefreshCw className="animate-spin" size={18}/> : <RefreshCw size={18} />} Rotate
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
             <Link href="/docs" className="glass-panel p-5 rounded-2xl border border-white/5 hover:border-red-500/30 transition-colors flex items-center gap-4 btn-press">
                <div className="bg-red-500/10 p-3 rounded-xl"><Book className="text-red-500" size={24}/></div>
                <div>
                  <h4 className="font-bold text-white">API Docs</h4>
                  <p className="text-xs text-gray-400">View all endpoints</p>
                </div>
             </Link>
             <Link href="/free" className="glass-panel p-5 rounded-2xl border border-white/5 hover:border-green-500/30 transition-colors flex items-center gap-4 btn-press">
                <div className="bg-green-500/10 p-3 rounded-xl"><Gift className="text-green-500" size={24}/></div>
                <div>
                  <h4 className="font-bold text-white">Free Requests</h4>
                  <p className="text-xs text-gray-400">Claim daily coins</p>
                </div>
             </Link>
             <Link href="/pricing" className="glass-panel p-5 rounded-2xl border border-white/5 hover:border-blue-500/30 transition-colors flex items-center gap-4 btn-press">
                <div className="bg-blue-500/10 p-3 rounded-xl"><ShoppingBag className="text-blue-500" size={24}/></div>
                <div>
                  <h4 className="font-bold text-white">Request Shop</h4>
                  <p className="text-xs text-gray-400">Buy more requests</p>
                </div>
             </Link>
          </div>

        </div>
      </div>
    </div>
  );
}
