import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import '../styles/globals.css';

function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-[#050505] z-[9999] flex flex-col items-center justify-center">
      <div className="relative flex items-center justify-center mb-8">
        <div className="absolute inset-0 rounded-full border-t-2 border-red-500 animate-spin scale-150"></div>
        {/* ලස්සන SVG ලෝගෝ එක */}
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
      
      {/* ලෝඩින් බාර් එක */}
      <div className="w-64 h-2 bg-gray-900 rounded-full mt-8 overflow-hidden border border-gray-800 shadow-[0_0_10px_rgba(239,68,68,0.2)]">
        <div className="h-full bg-gradient-to-r from-red-700 via-red-500 to-red-400 animate-loading-bar"></div>
      </div>
      <div className="flex justify-between w-64 mt-2 text-[10px] text-gray-500 font-mono">
        <span>Loading Assets...</span>
      </div>
    </div>
  );
}

export default function MyApp({ Component, pageProps }) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // තත්පර 6ක් ලෝඩ් වෙනවා
    const timer = setTimeout(() => {
      setLoading(false);
    }, 6000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      {loading ? <LoadingScreen /> : <Component {...pageProps} />}
    </>
  );
}
