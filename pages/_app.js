import { useEffect } from 'react';
import '../styles/globals.css';
import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../components/Toast';
import { useRouter } from 'next/router';
import SeoHead from '../components/SeoHead';
import AnnouncementBar from '../components/AnnouncementBar';
import AiAssistant from '../components/AiAssistant';
import RouteLoader from '../components/RouteLoader';

export default function MyApp({ Component, pageProps }) {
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


  return (
    <ToastProvider>
      <SeoHead />
      <RouteLoader />
      <AuthProvider>
        <Component {...pageProps} />
        <AnnouncementBar />
        <AiAssistant />
      </AuthProvider>
    </ToastProvider>
  );
}
