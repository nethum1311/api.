import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

// Page මාරු වෙද්දී උඩින් රතු loading bar එකක් + site එක open වෙද්දී පොඩි splash එකක්
export default function RouteLoader() {
  const router = useRouter();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const [splash, setSplash] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setSplash(false), 450);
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
        <div className="relative w-20 h-20">
          <div className="absolute inset-0 rounded-full border-2 border-red-500/15" />
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-red-500 border-r-red-500/60 animate-spin" />
          <div className="absolute inset-3 rounded-full border border-transparent border-b-orange-400/70 animate-spin" style={{ animationDuration: '1.6s', animationDirection: 'reverse' }} />
          <div className="absolute inset-[30%] rounded-full bg-red-600/30 blur-md animate-pulse" />
        </div>
        <p className="mt-5 text-xl font-black tracking-tight">SHAGGY<span className="text-red-500">API</span></p>
      </div>
    </>
  );
}
