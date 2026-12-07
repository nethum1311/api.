import Navbar from '../components/Navbar';
import { Box, Activity, ShieldCheck, Zap, ArrowRight, MessageSquare } from 'lucide-react';
import Link from 'next/link';

const featuredApis = [
  { title: 'SinhalaSub Search', desc: 'Search movies and TV shows from SinhalaSub with posters and links.', endpoint: '/sinhalasub/search' },
  { title: 'SinhalaCartoons', desc: 'Search and stream Sinhala dubbed cartoons instantly.', endpoint: '/sinhalacartoons/search' },
  { title: 'Facebook Downloader', desc: 'Download Facebook videos in HD and SD quality.', endpoint: '/api/facebook/dl' },
  { title: 'TikTok Downloader', desc: 'Download TikTok videos without watermark.', endpoint: '/api/tiktok/dl' },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans relative overflow-hidden">
      <Navbar />
      
      {/* Background Animation - Crystal Golaya */}
      <div className="absolute top-[10%] left-[-10%] w-[500px] h-[500px] bg-red-600/10 rounded-full blur-[120px] animate-slow-float pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-red-900/10 rounded-full blur-[150px] animate-slow-spin pointer-events-none"></div>
      <div className="absolute top-[40%] left-[50%] w-[300px] h-[300px] bg-red-500/5 rounded-full blur-[100px] animate-slow-float pointer-events-none"></div>

      <main className="pt-32 pb-20 px-4 max-w-5xl mx-auto relative z-10">
        
        {/* Hero Section */}
        <div className="mb-20 text-center md:text-left">
          <div className="inline-flex items-center gap-2 bg-red-500/10 border border-red-500/20 px-4 py-2 rounded-full text-red-400 text-xs font-bold tracking-widest uppercase mb-8 animate-glow">
            <Zap size={14} /> POWERED BY SHAGGY DEV
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-[1.1]">
            One Key.<br/>
            Every API <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-red-800">You Need.</span>
          </h1>
          <p className="text-gray-400 text-lg md:text-xl max-w-2xl mb-10 leading-relaxed">
            High-performance media, AI, search and utility APIs for developers. Sign in once, get your API key, and start building.
          </p>
          <div className="flex flex-wrap gap-4 justify-center md:justify-start">
            <Link href="/dashboard" className="bg-red-600 hover:bg-red-500 text-white font-bold py-4 px-8 rounded-xl flex items-center gap-2 transition-all duration-500 shadow-[0_0_30px_rgba(220,38,38,0.4)] hover:shadow-[0_0_50px_rgba(220,38,38,0.6)] hover:-translate-y-1">
              Open Dashboard <ArrowRight size={18} />
            </Link>
            <Link href="/docs" className="glass-panel text-white font-bold py-4 px-8 rounded-xl flex items-center gap-2 transition-all duration-500 hover:bg-white/10 hover:-translate-y-1">
              <span className="font-mono text-red-500">{'>_'}</span> Browse APIs
            </Link>
          </div>
        </div>

        {/* Stats Grid (Glass Panels) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20">
          {[
            { icon: Box, val: '274+', label: 'API Endpoints', sub: 'Across 11 categories' },
            { icon: Activity, val: '90.8k', label: 'Total Calls', sub: 'Platform-wide usage' },
            { icon: ShieldCheck, val: '99.9%', label: 'Uptime', sub: 'Enterprise reliability' },
            { icon: Zap, val: '150', label: 'Free Requests', sub: 'For every new user' },
          ].map((stat, i) => (
            <div key={i} className="glass-panel p-6 rounded-2xl hover:bg-white/5 transition-all duration-500 hover:-translate-y-1 group">
              <stat.icon className="text-red-500 mb-4 group-hover:scale-110 transition-transform duration-500" size={28} />
              <h3 className="text-3xl font-bold mb-1">{stat.val}</h3>
              <p className="text-gray-200 text-sm font-medium">{stat.label}</p>
              <p className="text-gray-500 text-xs mt-1">{stat.sub}</p>
            </div>
          ))}
        </div>

        {/* Featured APIs */}
        <div className="mb-20">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h2 className="text-3xl font-bold mb-2">Featured APIs</h2>
              <p className="text-gray-400">Newly added, battle-tested endpoints</p>
            </div>
            <Link href="/docs" className="text-red-500 hover:text-red-400 font-medium flex items-center gap-1 text-sm transition-colors">View all <ArrowRight size={14}/></Link>
          </div>

          <div className="space-y-4">
            {featuredApis.map((api, i) => (
              <div key={i} className="glass-panel p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-red-500/30 transition-all duration-500">
                <div className="flex gap-5">
                  <div className="bg-red-500/10 p-4 rounded-xl h-fit border border-red-500/20">
                    <Box className="text-red-500" size={24} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white mb-1">{api.title}</h3>
                    <p className="text-gray-400 text-sm">{api.desc}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 bg-black/50 px-4 py-2.5 rounded-xl border border-white/5 w-fit">
                  <span className="text-[10px] font-bold text-red-500 bg-red-500/10 px-2 py-1 rounded tracking-wider">GET</span>
                  <code className="text-sm font-mono text-gray-300">{api.endpoint}</code>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Community Section */}
        <div className="glass-panel p-12 rounded-3xl text-center relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent opacity-50 group-hover:opacity-100 transition-opacity duration-1000"></div>
          <MessageSquare className="text-red-500 mx-auto mb-6 group-hover:scale-110 transition-transform duration-500" size={40} />
          <h3 className="text-3xl font-bold mb-3">Be the first voice here</h3>
          <p className="text-gray-400 text-sm mb-8 max-w-md mx-auto">Share feedback, ideas or a request - the team reads every comment.</p>
          <button className="bg-red-600/20 text-red-400 border border-red-500/30 px-8 py-3 rounded-xl font-bold text-sm hover:bg-red-600/30 transition-all duration-500 hover:scale-105">
            Write a comment
          </button>
        </div>
      </main>
    </div>
  );
}
