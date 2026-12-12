import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

// Page මාරු වෙද්දී උඩින් රතු loading bar එකක් + site එක open වෙද්දී පොඩි splash එකක්
export default function RouteLoader() {
  const router = useRouter();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const [splash, setSplash] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setSplash(false), 700);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    let timer;
    const start = (url) => {
      if (url === router.asPath) return;
      setVisible(true); setProgress(8);
      clearInterval(timer);
      timer = setInterval(() => setProgress((p) => (p < 85 ? p + (90 - p) * 0.12 : p)), 120);
    };
    const done = () => {
      clearInterval(timer);
      setProgress(100);
      setTimeout(() => { setVisible(false); setProgress(0); }, 300);
    };
    router.events.on('routeChangeStart', start);
    router.events.on('routeChangeComplete', done);
    router.events.on('routeChangeError', done);
    return () => {
      clearInterval(timer);
      router.events.off('routeChangeStart', start);
      router.events.off('routeChangeComplete', done);
      router.events.off('routeChangeError', done);
    };
  }, [router]);

  return (
    <>
      <div className="fixed top-0 left-0 right-0 z-[10003] h-[3px] pointer-events-none" style={{ opacity: visible ? 1 : 0, transition: 'opacity .3s' }}>
        <div className="h-full bg-gradient-to-r from-red-700 via-red-500 to-orange-400 shadow-[0_0_12px_rgba(239,68,68,0.9)]" style={{ width: `${progress}%`, transition: 'width .2s ease' }} />
      </div>

      <div className={`fixed inset-0 z-[10004] bg-[#050505] flex flex-col items-center justify-center transition-opacity duration-500 ${splash ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        <div className="absolute w-72 h-72 rounded-full bg-red-600/10 blur-3xl" />
        {/* Hexagon badge logo */}
        <div className="relative w-28 h-28 flex items-center justify-center">
          <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full animate-spin" style={{ animationDuration: '6s' }}>
            <defs>
              <linearGradient id="rlg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ef4444" /><stop offset="1" stopColor="#7f1d1d" /></linearGradient>
            </defs>
            <polygon points="50,3 91,26 91,74 50,97 9,74 9,26" fill="none" stroke="url(#rlg)" strokeWidth="2.5" strokeDasharray="14 8" />
          </svg>
          <svg viewBox="0 0 100 100" className="absolute inset-3 w-[calc(100%-24px)] h-[calc(100%-24px)]">
            <polygon points="50,6 88,28 88,72 50,94 12,72 12,28" fill="#120607" stroke="#ef4444" strokeOpacity=".5" strokeWidth="1.5" />
          </svg>
          <span className="relative text-3xl font-black bg-gradient-to-br from-red-400 to-red-700 bg-clip-text text-transparent">S</span>
          <span className="absolute -bottom-1 -right-1 flex items-center gap-1 text-[9px] font-black bg-green-500 text-black px-1.5 py-0.5 rounded-md shadow-[0_0_12px_rgba(34,197,94,0.7)]"><span className="w-1 h-1 rounded-full bg-black animate-pulse" />LIVE</span>
        </div>
        <p className="mt-6 text-2xl font-black tracking-tight">SHAGGY<span className="text-red-500">API</span></p>
        <div className="flex flex-wrap justify-center gap-1.5 mt-3">
          {['🇱🇰 Made in Sri Lanka', '⚡ Free 1,000/day', '🤖 AI powered'].map((b) => (
            <span key={b} className="text-[10px] font-bold text-gray-300 bg-white/5 border border-white/10 rounded-full px-2.5 py-1">{b}</span>
          ))}
        </div>
        <div className="mt-6 w-40 h-1 rounded-full bg-white/5 overflow-hidden">
          <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-red-700 via-red-500 to-orange-400" style={{ animation: 'rlSlide 1s ease-in-out infinite' }} />
        </div>
        <style>{`@keyframes rlSlide{0%{transform:translateX(-100%)}100%{transform:translateX(200%)}}`}</style>
      </div>
    </>
  );
}
