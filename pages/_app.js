import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { SessionProvider } from "next-auth/react";
import '../styles/globals.css';

function LoadingScreen({ progress }) {
  return (
    <div className="fixed inset-0 bg-[#050505] z-[9999] flex flex-col items-center justify-center">
      <div className="relative flex items-center justify-center mb-8">
        <div className="absolute inset-0 rounded-full border-t-2 border-red-500 animate-spin scale-150"></div>
        {/* ලෝඩින් එකේ ලෝගෝ එක */}
        <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-red-600 to-red-900 flex items-center justify-center shadow-[0_0_40px_rgba(220,38,38,0.5)] z-10 animate-glow">
           <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path>
           </svg>
        </div>
      </div>
      
      <h2 className="text-white text-2xl font-black tracking-widest mt-4">
        SHAGGY <span className="text-red-500">API</span>
      </h2>
      <p className="text-gray-500 text-xs mt-2 font-mono">api.shaggytech.online</p>
      
      <div className="w-64 h-2 bg-gray-900 rounded-full mt-8 overflow-hidden border border-gray-800 shadow-[0_0_10px_rgba(239,68,68,0.2)]">
        <div className="h-full bg-gradient-to-r from-red-700 via-red-500 to-red-400 transition-all duration-200 ease-out" style={{ width: `${progress}%` }}></div>
      </div>
      <div className="flex justify-between w-64 mt-2 text-[10px] text-gray-500 font-mono">
        <span>Loading Assets...</span>
        <span>{progress}%</span>
      </div>
    </div>
  );
}

function MyApp({ Component, pageProps: { session, ...pageProps } }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleStart = () => {
      setLoading(true);
      setProgress(30);
      setTimeout(() => setProgress(70), 200);
      setTimeout(() => setProgress(90), 500);
    };
    const handleComplete = () => {
      setProgress(100);
      setTimeout(() => setLoading(false), 300);
    };

    router.events.on('routeChangeStart', handleStart);
    router.events.on('routeChangeComplete', handleComplete);
    router.events.on('routeChangeError', handleComplete);

    return () => {
      router.events.off('routeChangeStart', handleStart);
      router.events.off('routeChangeComplete', handleComplete);
      router.events.off('routeChangeError', handleComplete);
    };
  }, [router]);

  return (
    <SessionProvider session={session}>
      {loading && <LoadingScreen progress={progress} />}
      <Component {...pageProps} />
    </SessionProvider>
  );
}

export default MyApp;
