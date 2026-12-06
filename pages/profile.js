import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { Menu, Key, Users, Link as LinkIcon, Copy, CheckCircle2, Award } from 'lucide-react';
import { useRouter } from 'next/router';

export default function Profile() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [copied, setCopied] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const savedUser = localStorage.getItem('shaggy_user');
    if (savedUser) setUser(JSON.parse(savedUser));
    else router.push('/login');
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('shaggy_user');
    router.push('/login');
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!user) return null;

  const referralLink = `https://api.shaggytech.online/login?ref=${user.username}`;

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans flex">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} user={user} onLogout={handleLogout} />

      <div className="flex-1 lg:ml-[280px] w-full overflow-hidden">
        <nav className="border-b border-gray-800/50 p-4 flex justify-between items-center bg-[#050505]/80 backdrop-blur-md sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden text-gray-400 hover:text-white"><Menu size={24} /></button>
            <h2 className="text-lg font-semibold text-gray-200 hidden sm:block">My Profile</h2>
          </div>
        </nav>

        <main className="p-4 md:p-8 max-w-4xl mx-auto">
          <div className="bg-[#0f0f13] rounded-3xl border border-gray-800 p-8 shadow-2xl relative overflow-hidden">
            {/* Background Design */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-[80px]"></div>
            
            <div className="flex items-center gap-6 mb-8 relative z-10">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center text-3xl font-bold shadow-lg shadow-blue-500/20">
                {user.username.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="text-3xl font-bold">{user.username}</h1>
                <p className="text-gray-400 flex items-center gap-2 mt-1">
                  <Award size={16} className="text-yellow-500"/> Developer Account
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
              {/* API Key Card */}
              <div className="bg-[#050505] border border-gray-800 p-5 rounded-2xl">
                <div className="flex items-center gap-2 text-gray-400 mb-3">
                  <Key size={18} /> Your API Key
                </div>
                <div className="flex justify-between items-center bg-[#141414] p-3 rounded-xl border border-gray-800">
                  <code className="text-green-400 text-sm truncate mr-2">{user.apiKey}</code>
                  <button onClick={() => copyToClipboard(user.apiKey)} className="text-gray-400 hover:text-white bg-gray-800 p-2 rounded-lg transition-colors">
                    {copied ? <CheckCircle2 size={16} className="text-green-500"/> : <Copy size={16} />}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-2">Use this key to authenticate your API requests.</p>
              </div>

              {/* Requests Card */}
              <div className="bg-[#050505] border border-gray-800 p-5 rounded-2xl">
                <div className="flex items-center gap-2 text-gray-400 mb-3">
                  <Users size={18} /> Remaining Requests
                </div>
                <div className="text-4xl font-bold text-white mb-1">{user.requestsRemaining}</div>
                <p className="text-xs text-green-400">Active</p>
              </div>
            </div>

            {/* Referral System */}
            <div className="mt-6 bg-gradient-to-r from-purple-900/20 to-blue-900/20 border border-purple-500/30 p-6 rounded-2xl relative z-10">
              <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                <LinkIcon size={18} className="text-purple-400"/> Invite Friends & Earn
              </h3>
              <p className="text-sm text-gray-400 mb-4">Share your link. When a friend registers, you get <strong className="text-white">+50 requests</strong>!</p>
              
              <div className="flex justify-between items-center bg-[#050505] p-3 rounded-xl border border-gray-800">
                <code className="text-purple-300 text-sm truncate mr-2">{referralLink}</code>
                <button onClick={() => copyToClipboard(referralLink)} className="text-white bg-purple-600 hover:bg-purple-500 px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
                  Copy Link
                </button>
              </div>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}
