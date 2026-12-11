import { useState } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { Box, Activity, ShieldCheck, Zap, ArrowRight, MessageSquare } from 'lucide-react';
import Link from 'next/link';
import useSWR from 'swr';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import LiveNumber from '../components/LiveNumber';
import ApiFlowDemo from '../components/ApiFlowDemo';
import { ALL_ENDPOINTS } from '../lib/endpoints';

const fetcher = (url) => axios.get(url).then(res => res.data);

export default function Home() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user } = useAuth();
  const { data: stats } = useSWR('/api/stats', fetcher, { refreshInterval: 2000, dedupingInterval: 1000, revalidateOnFocus: true });

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans flex">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <Navbar toggleSidebar={() => setIsSidebarOpen(true)} />

      <div className="flex-1 lg:ml-[280px] w-full pt-16 lg:pt-0">
        <main className="p-4 md:p-10 max-w-5xl mx-auto">
          
          <div className="mb-12 text-center md:text-left pt-10">
            <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight">
              One Key.<br/>
              Every API <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-red-800">You Need.</span>
            </h1>
            <p className="text-gray-400 text-lg max-w-2xl mb-8 mx-auto md:mx-0">
              High-performance media, AI, search and utility APIs for developers.
            </p>
            <div className="flex flex-wrap gap-4 justify-center md:justify-start">
              <Link href="/dashboard" className="bg-red-600 hover:bg-red-500 text-white font-bold py-4 px-8 rounded-xl flex items-center gap-2 transition-all btn-press">
                Open Dashboard <ArrowRight size={18} />
              </Link>
              <Link href="/docs" className="glass-panel text-white font-bold py-4 px-8 rounded-xl flex items-center gap-2 transition-all btn-press">
                <span className="font-mono text-red-500">{'>_'}</span> Browse APIs
              </Link>
            </div>
          </div>

          {/* Live Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16">
            {[
              { icon: Box, val: ALL_ENDPOINTS.length, label: 'API Endpoints', sub: 'Movies, AI, Anime & Downloads' },
              { icon: Activity, val: <LiveNumber value={stats?.requests} />, label: 'Total Calls', sub: 'Updates live', live: true },
              { icon: ShieldCheck, val: '99.9%', label: 'Uptime', sub: 'View system status', href: '/status' },
              { icon: Zap, val: user ? user.requestsRemaining : '150', label: 'Your Requests', sub: 'Remaining balance' },
            ].map((stat, i) => (
              <Link key={i} href={stat.href || '#'} onClick={(e) => !stat.href && e.preventDefault()} className="glass-panel p-5 rounded-2xl relative block">
                {stat.live && <span className="absolute top-5 right-5 flex items-center gap-1.5 text-[10px] font-bold text-green-400"><span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> LIVE</span>}
                <stat.icon className="text-red-500 mb-4" size={24} />
                <h3 className="text-2xl font-bold mb-1">{stat.val}</h3>
                <p className="text-gray-300 text-sm font-medium">{stat.label}</p>
                <p className="text-gray-600 text-xs mt-1">{stat.sub}</p>
              </Link>
            ))}
          </div>

          {/* API එක වැඩ කරන විදිය - video එකක් වගේ */}
          <section className="mb-16">
            <h2 className="text-2xl md:text-3xl font-black mb-2">See it in action</h2>
            <p className="text-gray-400 text-sm mb-6">From one line of code to a working WhatsApp bot in seconds.</p>
            <ApiFlowDemo />
          </section>
        </main>
      </div>
    </div>
  );
}
