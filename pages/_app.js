import { useEffect, useState } from 'react';
import '../styles/globals.css';
import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../components/Toast';
import { useRouter } from 'next/router';
import SeoHead from '../components/SeoHead';

function InitialLoadingScreen() {
  return (
    <div className="fixed inset-0 bg-[#050505] z-[9999] flex flex-col items-center justify-center">
      <div className="relative flex items-center justify-center mb-8">
        {/* කැරකෙන රවුම */}
        <div className="absolute inset-0 rounded-full border-t-2 border-red-500 animate-spin scale-150"></div>
        
        {/* ලෝගෝ එක (රතු පාට Glow එකත් එක්ක) */}
        <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-red-600 to-red-900 flex items-center justify-center shadow-[0_0_40px_rgba(220,38,38,0.5)] z-10 animate-glow">
           <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path>
           </svg>
        </div>
      </div>
      
      <h2 className="text-white text-2xl font-black tracking-widest mt-4">
        SHAGGY <span className="text-red-500">API</span>
      </h2>
      <p className="text-gray-500 text-xs mt-2 font-mono">free.shaggytech.online</p>
    </div>
  );
}

export default function MyApp({ Component, pageProps }) {
  const [initialLoading, setInitialLoading] = useState(true);
  const router = useRouter();

  // Earn page එකේ ads load වුණාට පස්සේ වෙන page එකකට ගියොත් full reload කරනවා
  // (එතකොට docs වගේ pages වල ads පේන්නේ නෑ)
  useEffect(() => {
    const onRoute = (url) => {
      if (window.__shaggyAds && !url.startsWith('/free')) window.location.reload();
    };
    router.events.on('routeChangeComplete', onRoute);
    return () => router.events.off('routeChangeComplete', onRoute);
  }, [router]);

  useEffect(() => {
    // තත්පර 2.5ක් ලෝඩින් එක පෙන්නනවා
    const timer = setTimeout(() => setInitialLoading(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  if (initialLoading) return <><SeoHead /><InitialLoadingScreen /></>;

  return (
    <ToastProvider>
      <SeoHead />
      <AuthProvider>
        <Component {...pageProps} />
      </AuthProvider>
    </ToastProvider>
  );
}
