import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Key, Users, Link as LinkIcon, Copy, CheckCircle2, Award } from 'lucide-react';
import { useRouter } from 'next/router';
import axios from 'axios';
import useSWR from 'swr';

const fetcher = (url) => axios.get(url).then(res => res.data);

export default function Profile() {
  const [localUser, setLocalUser] = useState(null);
  const [copied, setCopied] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const savedUser = localStorage.getItem('shaggy_user');
    if (savedUser) setLocalUser(JSON.parse(savedUser));
    else router.push('/login');
  }, [router]);

  const { data: liveUser } = useSWR(localUser ? `/api/auth/me?apiKey=${localUser.apiKey}` : null, fetcher, { refreshInterval: 5000 });
  const user = liveUser || localUser;

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!user) return null;
  const referralLink = `https://api.shaggytech.online/login?ref=${user.username}`;

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans">
      <Navbar />
      
      <main className="pt-32 pb-16 px-4 max-w-4xl mx-auto">
        <div className="bg-white/5 backdrop-blur-2xl rounded-3xl border border-white/10 p-8 shadow-[0_0_50px_rgba(239,68,68,0.05)] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-red-500/10 rounded-full blur-[80px]"></div>
          
          <div className="flex items-center gap-6 mb-8 relative z-10">
            {/* මෙතන ප්‍රොෆයිල් ලෝගෝ එක 360 කැරකෙනවා */}
            <div className="w-20 h-20 bg-gradient-to-br from-red-600 to-red-900 rounded-2xl flex items-center justify-center text-3xl font-bold shadow-[0_0_20px_rgba(239,68,68,0.4)] animate-spin-360">
              <span className="animate-none">{user.username.charAt(0).toUpperCase()}</span>
            </div>
            <div>
              <h1 className="text-3xl font-bold">{user.username}</h1>
              <p className="text-gray-400 flex items-center gap-2 mt-1">
                <Award size={16} className="text-yellow-500"/> Developer Account
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
            <div className="bg-black/40 border border-gray-800 p-5 rounded-2xl hover:border-red-500/30 transition-colors">
              <div className="flex items-center gap-2 text-gray-400 mb-3">
                <Key size={18} /> Your API Key
              </div>
              <div className="flex justify-between items-center bg-[#0a0a0a] p-3 rounded-xl border border-gray-800">
                <code className="text-red-400 text-sm truncate mr-2">{user.apiKey}</code>
                <button onClick={() => copyToClipboard(user.apiKey)} className="text-gray-400 hover:text-white bg-gray-800 p-2 rounded-lg transition-colors btn-press">
                  {copied ? <CheckCircle2 size={16} className="text-green-500"/> : <Copy size={16} />}
                </button>
              </div>
            </div>

            <div className="bg-black/40 border border-gray-800 p-5 rounded-2xl hover:border-red-500/30 transition-colors">
              <div className="flex items-center gap-2 text-gray-400 mb-3">
                <Users size={18} /> Remaining Requests (Live)
              </div>
              <div className="text-4xl font-bold text-white mb-1">{user.requestsRemaining}</div>
              <p className="text-xs text-green-400 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> Updating live
              </p>
            </div>
          </div>

          <div className="mt-6 bg-gradient-to-r from-red-900/20 to-black border border-red-500/30 p-6 rounded-2xl relative z-10">
            <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
              <LinkIcon size={18} className="text-red-400"/> Invite Friends & Earn
            </h3>
            <p className="text-sm text-gray-400 mb-4">Share your link. When a friend registers, you get <strong className="text-white">+20 requests</strong>!</p>
            
            <div className="flex justify-between items-center bg-black/50 p-3 rounded-xl border border-gray-800">
              <code className="text-red-300 text-sm truncate mr-2">{referralLink}</code>
              <button onClick={() => copyToClipboard(referralLink)} className="text-white bg-red-600 hover:bg-red-500 px-4 py-2 rounded-lg text-sm font-semibold transition-colors btn-press">
                Copy Link
              </button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
