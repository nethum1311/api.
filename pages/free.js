import { useState, useEffect, useRef } from 'react';
import Script from 'next/script';
import Link from 'next/link';
import axios from 'axios';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { Gift, Star, ExternalLink, CheckCircle2, Lock, Clock, Loader2, Info, Hourglass, Zap, ShieldCheck } from 'lucide-react';

// Smartlinks - මේ දෙකටම ගිහින් තත්පර 5ක් ඉන්න ඕන
const SMARTLINKS = {
  1: 'https://araplhn.org/4/5870815cdbd4b41fcf8ea6ba7f780b00',
  2: 'https://asiafilm.org/4/eb0f208c7fc82979c96a1bab8933db84',
};
const AD_SECONDS = 5;
const DAILY_REWARD = 1000;

function timeLeft(target, now) {
  const ms = new Date(target).getTime() - now;
  if (ms <= 0) return null;
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  if (h >= 24) return `${Math.floor(h / 24)}d ${h % 24}h`;
  return h > 0 ? `${h}h ${m}m` : `${m}m ${s}s`;
}

export default function FreeRequests() {
  const { user, loading, mutate } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [away, setAway] = useState(null);
  const [busy, setBusy] = useState('');
  const [spinResult, setSpinResult] = useState(null);
  const [now, setNow] = useState(Date.now());
  const awayRef = useRef(null);
  const finishRef = useRef(null);

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading, router]);

  useEffect(() => {
    window.__shaggyAds = true; // මේ page එකෙන් ගියාම _app.js එක reload කරනවා
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  // Sponsor tab එකෙන් ආපහු ආවම තත්පර 5 පිරුණද බලනවා
  finishRef.current = async (slot, openedAt) => {
    const secs = Math.floor((Date.now() - openedAt) / 1000);
    if (secs < AD_SECONDS) {
      toast.error(`You came back after ${secs}s. Stay at least ${AD_SECONDS} seconds on the sponsor page.`, 'Task not completed');
      return;
    }
    try {
      await axios.post('/api/free/ad-task', { action: 'complete', slot });
      toast.success(`Sponsor ${slot} verified.`, 'Task completed');
      mutate();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Verification failed. Try again.', 'Task not completed');
    }
  };

  useEffect(() => {
    const leave = () => { if (awayRef.current) awayRef.current.left = true; };
    const back = () => {
      if (document.visibilityState !== 'visible') return;
      const a = awayRef.current;
      if (!a || !a.left) return;
      awayRef.current = null;
      setAway(null);
      finishRef.current(a.slot, a.openedAt);
    };
    const onVis = () => (document.hidden ? leave() : back());
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('blur', leave);
    window.addEventListener('focus', back);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('blur', leave);
      window.removeEventListener('focus', back);
    };
  }, []);

  const openSponsor = (slot) => {
    const w = window.open(SMARTLINKS[slot], '_blank');
    if (!w) return toast.warning('Your browser blocked the sponsor page. Allow pop-ups for this site and try again.', 'Pop-up blocked');
    try { w.opener = null; } catch (e) {}
    awayRef.current = { slot, openedAt: Date.now(), left: false };
    setAway({ slot });
    axios.post('/api/free/ad-task', { action: 'start', slot }).catch(() => {});
  };

  const cancelAway = () => { awayRef.current = null; setAway(null); };

  const claimDaily = async () => {
    setBusy('daily');
    try {
      await axios.post('/api/free/claim-daily');
      toast.success(`${DAILY_REWARD.toLocaleString()} requests added. They expire in 3 days.`, 'Daily reward claimed');
      mutate();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Claim failed.');
    }
    setBusy('');
  };

  const spinWheel = async () => {
    setBusy('spin');
    setSpinResult(null);
    try {
      const res = await axios.post('/api/free/spin');
      await new Promise((r) => setTimeout(r, 1500));
      setSpinResult(res.data.reward);
      toast.success(`You won ${res.data.reward} requests!`, 'Lucky spin');
      mutate();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Spin failed.');
    }
    setBusy('');
  };

  if (loading || !user) {
    return <div className="min-h-screen bg-[#050505] flex justify-center items-center"><Loader2 className="animate-spin text-red-500" size={40} /></div>;
  }

  const earn = user.earn || {};
  const tasks = earn.tasks || {};
  const adsDone = tasks.s1 && tasks.s2;
  const claimWait = earn.nextClaimAt && timeLeft(earn.nextClaimAt, now);
  const spinWait = earn.nextSpinAt && timeLeft(earn.nextSpinAt, now);
  const activeLeft = earn.activeUntil && timeLeft(earn.activeUntil, now);
  const batches = earn.batches || [];

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans flex">
      {/* Ads - මේ page එකේ විතරයි */}
      <Script id="ads-popunder" src="https://abscloud.org/1/f7bcf7e29bc5be1d0b7c8ad6e458748d" strategy="afterInteractive" data-cfasync="false" />
      <Script id="ads-socialbar" src="https://bauval.org/14/d3f00d5e141c69caedf5c8304812d5b7" strategy="afterInteractive" data-cfasync="false" />

      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <Navbar toggleSidebar={() => setIsSidebarOpen(true)} />

      <div className="flex-1 lg:ml-[280px] w-full pt-20 lg:pt-10 p-4 md:p-10">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-red-800 mb-2">Free Request Center</h1>
            <p className="text-gray-400 text-sm">Visit 2 sponsors, claim {DAILY_REWARD.toLocaleString()} requests every day.</p>
          </div>

          {/* Status */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="glass-panel p-4 rounded-2xl border border-white/10">
              <p className="text-xs text-gray-500">Balance</p>
              <p className="text-2xl font-black text-white">{user.requestsRemaining?.toLocaleString()}</p>
            </div>
            <div className={`glass-panel p-4 rounded-2xl border ${user.isActive ? 'border-green-500/30' : 'border-red-500/30'}`}>
              <p className="text-xs text-gray-500">Account</p>
              <p className={`text-lg font-bold ${user.isActive ? 'text-green-400' : 'text-red-400'}`}>{user.isActive ? 'Active' : 'Inactive'}</p>
              <p className="text-[11px] text-gray-500">{user.isActive && activeLeft ? `for ${activeLeft}` : 'Claim daily to activate'}</p>
            </div>
          </div>

          {/* How it works */}
          <div className="bg-blue-500/5 border border-blue-500/20 rounded-2xl p-4 mb-6 flex gap-3">
            <Info className="text-blue-400 shrink-0 mt-0.5" size={18} />
            <div className="text-xs text-gray-300 space-y-1.5 leading-relaxed">
              <p><b className="text-white">1.</b> Open both sponsor links and stay on each page for at least <b>{AD_SECONDS} seconds</b>. Coming back early does not count.</p>
              <p><b className="text-white">2.</b> Claim <b>{DAILY_REWARD.toLocaleString()} requests</b> once every 24 hours.</p>
              <p><b className="text-white">3.</b> Every claimed batch <b>expires 3 days after you claim it</b>. Unused requests from that batch are removed.</p>
              <p><b className="text-white">4.</b> Come back and claim every day to stay active. Active accounts can keep claiming with <b>no overall limit</b>.</p>
              <p className="text-gray-500">Purchased requests never expire. <Link href="/rules" className="text-red-400 underline">Full rules</Link></p>
            </div>
          </div>

          {/* Step 1: sponsors */}
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Step 1 · Visit sponsors</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            {[1, 2].map((slot) => {
              const done = tasks[`s${slot}`];
              const waiting = away?.slot === slot;
              return (
                <div key={slot} className={`glass-panel p-5 rounded-2xl border ${done ? 'border-green-500/30' : 'border-white/10'}`}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-xl ${done ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
                        {done ? <CheckCircle2 className="text-green-400" size={20} /> : <ExternalLink className="text-red-400" size={20} />}
                      </div>
                      <div>
                        <p className="font-bold">Sponsor {slot}</p>
                        <p className="text-xs text-gray-500">Stay {AD_SECONDS} seconds</p>
                      </div>
                    </div>
                    {done && <span className="text-xs font-bold text-green-400">Done</span>}
                  </div>
                  {waiting ? (
                    <div className="flex gap-2">
                      <div className="flex-1 flex items-center justify-center gap-2 bg-yellow-500/10 text-yellow-400 py-3 rounded-xl text-sm font-bold"><Hourglass size={16} className="animate-pulse" /> Waiting for you…</div>
                      <button onClick={cancelAway} className="px-4 rounded-xl bg-white/5 text-gray-400 text-sm btn-press">Cancel</button>
                    </div>
                  ) : (
                    <button onClick={() => openSponsor(slot)} disabled={done || !!away} className={`w-full py-3 rounded-xl font-bold text-sm btn-press ${done ? 'bg-green-600/20 text-green-400' : 'bg-red-600 hover:bg-red-500 disabled:opacity-50'}`}>
                      {done ? 'Completed' : `Open Sponsor ${slot}`}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Step 2: rewards */}
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Step 2 · Claim rewards</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <div className="glass-panel p-6 rounded-3xl border border-white/10 flex flex-col items-center text-center">
              <Gift size={40} className="text-red-500 mb-3" />
              <h3 className="text-xl font-bold mb-1">Daily {DAILY_REWARD.toLocaleString()} Requests</h3>
              <p className="text-gray-400 text-xs mb-5">Expires 3 days after claiming</p>
              <RewardButton busy={busy === 'daily'} wait={claimWait} locked={!adsDone} onClick={claimDaily} label={`Claim ${DAILY_REWARD.toLocaleString()}`} color="bg-red-600 hover:bg-red-500" />
            </div>

            <div className="glass-panel p-6 rounded-3xl border border-white/10 flex flex-col items-center text-center">
              <div className={`w-20 h-20 rounded-full border-4 border-dashed border-yellow-500 flex items-center justify-center mb-3 ${busy === 'spin' ? 'animate-spin' : ''}`}>
                {spinResult ? <span className="text-xl font-black">+{spinResult}</span> : <Star className="text-yellow-500" size={28} />}
              </div>
              <h3 className="text-xl font-bold mb-1">Lucky Spin</h3>
              <p className="text-gray-400 text-xs mb-5">Win 20 or 40 requests · once a day</p>
              <RewardButton busy={busy === 'spin'} wait={spinWait} locked={!adsDone} onClick={spinWheel} label="Spin Now" color="bg-yellow-500 hover:bg-yellow-400 text-black" />
            </div>
          </div>

          {/* Active batches */}
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Your free requests</h2>
          <div className="glass-panel rounded-2xl border border-white/10 divide-y divide-white/5 mb-10">
            {batches.length === 0 && <p className="text-gray-500 text-sm p-5 text-center">No active free requests. Claim your daily reward above.</p>}
            {batches.map((b, i) => (
              <div key={i} className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <Zap size={16} className="text-red-400" />
                  <div>
                    <p className="text-sm font-bold capitalize">{b.source} · {b.left.toLocaleString()} / {b.amount.toLocaleString()}</p>
                    <p className="text-xs text-gray-500">left in this batch</p>
                  </div>
                </div>
                <span className="text-xs text-orange-400 flex items-center gap-1"><Clock size={12} /> {timeLeft(b.expiresAt, now) || 'expiring'}</span>
              </div>
            ))}
          </div>

          <p className="text-center text-[11px] text-gray-600 flex items-center justify-center gap-1 mb-6"><ShieldCheck size={12} /> Ads keep {`SHAGGY API`} free for everyone.</p>
        </div>
      </div>
    </div>
  );
}

function RewardButton({ busy, wait, locked, onClick, label, color }) {
  if (wait) {
    return <div className="w-full py-3 rounded-xl bg-white/5 text-gray-400 font-bold text-sm flex items-center justify-center gap-2"><Clock size={16} /> Next in {wait}</div>;
  }
  if (locked) {
    return <div className="w-full py-3 rounded-xl bg-white/5 text-gray-500 font-bold text-sm flex items-center justify-center gap-2"><Lock size={16} /> Complete Step 1 first</div>;
  }
  return (
    <button onClick={onClick} disabled={busy} className={`w-full py-3 rounded-xl font-bold text-sm btn-press flex items-center justify-center gap-2 ${color}`}>
      {busy ? <><Loader2 size={16} className="animate-spin" /> Please wait…</> : label}
    </button>
  );
}
