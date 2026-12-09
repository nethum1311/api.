import { useAuth } from '../context/AuthContext';
import { Loader2, Copy, CheckCircle2 } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { useState } from 'react';

export default function Dashboard() {
  const { user, loading } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  if (loading) return <div className="min-h-screen bg-[#050505] flex justify-center items-center"><Loader2 className="animate-spin text-red-500" size={40}/></div>;
  if (!user) return null;

  const copyKey = () => {
    navigator.clipboard.writeText(user.apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <Navbar toggleSidebar={() => setIsSidebarOpen(true)} />
      <div className="flex-1 lg:ml-[280px] p-8 mt-16 lg:mt-0">
        <h1 className="text-3xl font-bold mb-6">Welcome, {user.username}</h1>
        <div className="bg-[#0f0f11] p-6 rounded-2xl border border-white/10 mb-6">
          <p className="text-gray-400 mb-2">Your API Key</p>
          <div className="flex items-center gap-3">
            <code className="text-cyan-400 break-all bg-black/50 p-3 rounded-lg flex-1">{user.apiKey}</code>
            <button onClick={copyKey} className="bg-white/10 p-3 rounded-lg hover:bg-white/20 transition">
              {copied ? <CheckCircle2 className="text-green-500" size={20} /> : <Copy size={20} />}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-[#0f0f11] p-6 rounded-2xl border border-white/10">
            <p className="text-gray-400">Requests Left</p>
            <p className="text-3xl font-bold">{user.requestsRemaining}</p>
          </div>
          <div className="bg-[#0f0f11] p-6 rounded-2xl border border-white/10">
            <p className="text-gray-400">Account Status</p>
            <p className="text-3xl font-bold text-green-500">{user.isActive ? 'Active' : 'Inactive'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}.
