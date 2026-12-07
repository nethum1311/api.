import { useEffect, useState } from 'react';
import '../styles/globals.css';
import { AuthProvider } from '../context/AuthContext';

function InitialLoadingScreen() {
  return (
    <div className="fixed inset-0 bg-[#050505] z-[9999] flex flex-col items-center justify-center">
      <div className="relative flex items-center justify-center mb-8">
        <div className="absolute inset-0 rounded-full border-t-2 border-red-500 animate-spin scale-150"></div>
        <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-red-600 to-red-900 flex items-center justify-center shadow-[0_0_40px_rgba(220,38,38,0.5)] z-10 animate-glow">
           <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path>
           </svg>
        </div>
      </div>
      <h2 className="text-white text-2xl font-black tracking-widest mt-4">
        SHAGGY <span className="text-red-500">API</span>
      </h2>
      <div className="w-64 h-2 bg-gray-900 rounded-full mt-8 overflow-hidden border border-gray-800">
        <div className="h-full bg-gradient-to-r from-red-700 to-red-500 animate-loading-bar"></div>
      </div>
    </div>
  );
}

export default function MyApp({ Component, pageProps }) {
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    // සයිට් එකට පලවෙනි පාර එනකොට තත්පර 3ක් ලෝඩ් වෙනවා
    const timer = setTimeout(() => setInitialLoading(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  if (initialLoading) return <InitialLoadingScreen />;

  return (
    <AuthProvider>
      <Component {...pageProps} />
    </AuthProvider>
  );
}
