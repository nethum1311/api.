import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import '../styles/globals.css';

function LoadingScreen({ progress }) {
  return (
    <div className="fixed inset-0 bg-[#050505] z-[9999] flex flex-col items-center justify-center">
      <div className="relative w-40 h-40 flex items-center justify-center">
        {/* ලස්සන කවාකාර Animation එක */}
        <div className="absolute inset-0 rounded-full border-t-2 border-blue-500 animate-spin"></div>
        <div className="absolute inset-2 rounded-full border-r-2 border-purple-500 animate-spin direction-reverse"></div>
        <div className="absolute inset-4 rounded-full border-b-2 border-cyan-400 animate-spin"></div>
        <div className="text-white font-bold text-2xl z-10">SA</div>
      </div>
      <h2 className="text-white text-xl font-bold mt-8 tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
        SHAGGY API
      </h2>
      <p className="text-gray-500 text-sm mt-2 font-mono">api.shaggytech.online</p>
      
      <div className="w-64 h-1 bg-gray-800 rounded-full mt-6 overflow-hidden">
        <div className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300" style={{ width: `${progress}%` }}></div>
      </div>
      <div className="flex justify-between w-64 mt-2 text-xs text-gray-400 font-mono">
        <span>Loading endpoints</span>
        <span>{progress}%</span>
      </div>
    </div>
  );
}

export default function App({ Component, pageProps }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleStart = () => {
      setLoading(true);
      setProgress(25);
      setTimeout(() => setProgress(50), 200);
      setTimeout(() => setProgress(75), 500);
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
    <>
      {loading && <LoadingScreen progress={progress} />}
      <Component {...pageProps} />
    </>
  );
}
