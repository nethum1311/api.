import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Gift, PlayCircle, Star, Loader2, CheckCircle2, ShieldAlert } from 'lucide-react';
import axios from 'axios';
import Link from 'next/link';

export default function FreeRequests() {
  const { user, mutate } = useAuth();
  const [adsWatched, setAdsWatched] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinResult, setSpinResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dailyLoading, setDailyLoading] = useState(false);
  const [activating, setActivating] = useState(false);

  // ඇඩ් බලන සිමියුලේෂන් එක
  const watchAd = () => {
    if (adsWatched < 2) {
      setLoading(true);
      setTimeout(() => { 
        setAdsWatched(prev => prev + 1); 
        setLoading(false); 
      }, 2000);
    }
  };

  // ඇඩ්ස් 2ක් බැලුවට පස්සේ ඇකවුන්ට් එක ඇක්ටිව් කරනවා
  const activateAccount = async () => {
    if (adsWatched < 2) return alert("Please watch 2 ads first!");
    setActivating(true);
    try {
      await axios.post('/api/free/watch-ads');
      alert("Account Activated for 3 days! 🎉");
      setAdsWatched(0);
      mutate(); // ඩේටා අප්ඩේට් කරනවා
    } catch (err) {
      alert(err.response?.data?.error || "Failed to activate");
    }
    setActivating(false);
  };

  // ඩේලි 100 Requests
  const claimDaily = async () => {
    setDailyLoading(true);
    try {
      await axios.post('/api/free/claim-daily');
      alert("Successfully claimed 100 Requests!");
      mutate();
    } catch (err) { alert(err.response?.data?.error || "Failed"); }
    setDailyLoading(false);
  };

  // Spin Wheel
  const spinWheel = async () => {
    setIsSpinning(true);
    try {
      const res = await axios.post('/api/free/spin');
      setSpinResult(res.data.reward);
      mutate();
    } catch (err) { alert(err.response?.data?.error || "Failed"); setIsSpinning(false); }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white p-6 flex items-center justify-center">
      <div className="max-w-4xl w-full">
        
        <div className="text-center mb-10">
          <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-red-800 mb-4">Free Request Center</h1>
          <p className="text-gray-400">Watch ads, spin the wheel, and get free API coins!</p>
          <Link href="/rules" className="text-xs text-red-400 hover:text-red-300 underline mt-2 inline-block">Read Rules & Terms</Link>
        </div>

        {/* ඇකවුන්ට් එක ඇක්ටිව් නැත්නම් මේක පෙන්නනවා */}
        {user && !user.isActive && (
          <div className="bg-red-500/10 border border-red-500/30 p-6 rounded-2xl mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <ShieldAlert className="text-red-500" size={32} />
              <div>
                <h3 className="text-red-400 font-bold text-lg">Account Inactive!</h3>
                <p className="text-gray-400 text-sm">Please watch 2 ads to activate your account for 3 days.</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-white font-bold">{adsWatched} / 2 Ads</span>
              {adsWatched < 2 ? (
                <button onClick={watchAd} disabled={loading} className="bg-red-600 hover:bg-red-500 text-white font-bold py-2 px-6 rounded-xl btn-press">
                  {loading ? "Watching..." : "Watch Ad"}
                </button>
              ) : (
                <button onClick={activateAccount} disabled={activating} className="bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-6 rounded-xl btn-press">
                  {activating ? "Activating..." : "Activate Now"}
                </button>
              )}
            </div>
          </div>
        )}

        {/* ඇකවුන්ට් එක ඇක්ටිව් නම් මේවා පෙන්නනවා */}
        <div className={`grid grid-cols-1 md:grid-cols-3 gap-6 ${!user?.isActive ? 'opacity-50 pointer-events-none' : ''}`}>
          
          {/* Daily Claim */}
          <div className="glass-panel p-6 rounded-3xl border border-white/10 flex flex-col items-center text-center">
            <PlayCircle size={40} className="text-red-500 mb-4" />
            <h2 className="text-xl font-bold mb-2">Daily 100 Reqs</h2>
            <p className="text-gray-400 text-sm mb-6">Claim 100 free requests every 24 hours.</p>
            <button onClick={claimDaily} disabled={dailyLoading} className="w-full bg-red-600 py-3 rounded-xl font-bold btn-press">
              {dailyLoading ? "Claiming..." : "Claim 100 Requests"}
            </button>
          </div>

          {/* Spin Wheel */}
          <div className="glass-panel p-6 rounded-3xl border border-white/10 flex flex-col items-center text-center">
            <Star size={40} className="text-yellow-500 mb-4" />
            <h2 className="text-xl font-bold mb-2">Lucky Spin</h2>
            <p className="text-gray-400 text-sm mb-6">Spin to win 20 or 40 requests!</p>
            <div className={`w-32 h-32 rounded-full border-4 border-dashed border-yellow-500 flex items-center justify-center mb-6 ${isSpinning ? 'animate-spin' : ''}`}>
               <span className="text-2xl font-bold">{spinResult ? `+${spinResult}` : '?'}</span>
            </div>
            <button onClick={spinWheel} disabled={isSpinning} className="w-full bg-yellow-600 py-3 rounded-xl font-bold text-black btn-press">
              {isSpinning ? "Spinning..." : "Spin Now"}
            </button>
          </div>

          {/* Referral */}
          <div className="glass-panel p-6 rounded-3xl border border-white/10 flex flex-col items-center text-center">
            <Gift size={40} className="text-green-500 mb-4" />
            <h2 className="text-xl font-bold mb-2">Refer & Earn</h2>
            <p className="text-gray-400 text-sm mb-6">Invite friends. Get 20 requests per valid referral.</p>
            <div className="bg-black/50 p-3 rounded-xl border border-white/10 w-full mb-6">
              <code className="text-xs text-gray-300 break-all">https://free.shaggytech.online/register?ref={user?.username}</code>
            </div>
            <button className="w-full bg-green-600 py-3 rounded-xl font-bold btn-press">Copy Link</button>
          </div>

        </div>
      </div>
    </div>
  );
}
