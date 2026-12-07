import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { SessionProvider } from "next-auth/react";
import '../styles/globals.css';

function LoadingScreen({ progress }) {
  return (
    <div className="fixed inset-0 bg-[#050505] z-[9999] flex flex-col items-center justify-center">
      <div className="relative flex items-center justify-center mb-8">
        <div className="absolute inset-0 rounded-full border-t-2 border-red-500 animate-spin scale-150"></div>
        <img src="https://tmpfiles.org/dl/w0ABzW8qYjlu/img-20261207-wa0000.jpg" alt="Shaggy API" className="w-24 h-24 rounded-2xl shadow-[0_0_30px_rgba(239,68,68,0.5)] z-10" />
      </div>
      
      <h2 className="text-white text-2xl font-black tracking-widest mt-4">
        SHAGGY <span className="text-red-500">API</span>
      </h2>
      <p className="text-gray-500 text-xs mt-2 font-mono">api.shaggytech.online</p>
      
      <div className="w-64 h-1.5 bg-gray-900 rounded-full mt-8 overflow-hidden border border-gray-800">
        <div className="h-full bg-gradient-to-r from-red-700 to-red-500 transition-all duration-300" style={{ width: `${progress}%` }}></div>
      </div>
      <div className="flex justify-between w-64 mt-2 text-[10px] text-gray-500 font-mono">
        <span>Initializing Systems...</span>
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
      setProgress(20);
      setTimeout(() => setProgress(60), 300);
      setTimeout(() => setProgress(85), 800);
    };
    const handleComplete = () => {
      setProgress(100);
      setTimeout(() => setLoading(false), 400);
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
