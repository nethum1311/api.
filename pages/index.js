import Navbar from '../components/Navbar';
import { Box, Activity, ShieldCheck, Zap, ArrowRight, MessageSquare } from 'lucide-react';
import Link from 'next/link';

const featuredApis = [
  { title: 'Weather Current', desc: 'Live weather for any city worldwide - temperature, humidity, wind, visibility', endpoint: '/api/weather/current' },
  { title: 'Weather Forecast', desc: '1-7 day forecast with rain chances, highs/lows and wind', endpoint: '/api/weather/forecast' },
  { title: 'Air Quality', desc: 'AQI band + PM2.5, PM10, ozone and more for any city', endpoint: '/api/weather/air-quality' },
  { title: 'Weather Alerts', desc: 'Worldwide severe weather alerts - storms, floods, heat', endpoint: '/api/weather/alerts' },
  { title: 'CineSubz Search', desc: 'Search the CineSubz catalog - movies & TV shows with posters, quality and year', endpoint: '/api/cinesubz/search' },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans">
      <Navbar />
      
      <main className="pt-32 pb-20 px-4 max-w-5xl mx-auto">
        {/* Hero Section */}
        <div className="mb-12">
          <div className="inline-flex items-center gap-2 bg-red-500/10 border border-red-500/20 px-3 py-1.5 rounded-full text-red-400 text-xs font-semibold mb-6">
            <Zap size={14} /> POWERED BY SHAGGY DEV
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight">
            One Key.<br/>
            Every API <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-red-700">You Need.</span>
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mb-8">
            High-performance media, AI, search and utility APIs for developers and creators. Sign in once, get your API key, and start building.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link href="/dashboard" className="bg-red-600 hover:bg-red-500 text-white font-semibold py-3 px-6 rounded-lg flex items-center gap-2 transition-all">
              Open Dashboard <ArrowRight size={18} />
            </Link>
            <Link href="/docs" className="bg-[#111] hover:bg-[#1a1a1a] border border-gray-800 text-white font-semibold py-3 px-6 rounded-lg flex items-center gap-2 transition-all">
              <span className="font-mono">{'>_'}</span> Browse APIs
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16">
          {[
            { icon: Box, val: '274+', label: 'API Endpoints', sub: 'Across 11 categories' },
            { icon: Activity, val: '90.8k', label: 'Total Calls', sub: 'Platform-wide usage' },
            { icon: ShieldCheck, val: '99.9%', label: 'Uptime', sub: 'Enterprise reliability' },
            { icon: Zap, val: '500', label: 'Free Requests', sub: '7-day trial for every new user' },
          ].map((stat, i) => (
            <div key={i} className="bg-[#0f0f11] border border-gray-800 p-5 rounded-2xl">
              <stat.icon className="text-red-500 mb-4" size={24} />
              <h3 className="text-2xl font-bold mb-1">{stat.val}</h3>
              <p className="text-gray-300 text-sm font-medium">{stat.label}</p>
              <p className="text-gray-600 text-xs mt-1">{stat.sub}</p>
            </div>
          ))}
        </div>

        {/* Featured APIs */}
        <div className="mb-16">
          <div className="flex justify-between items-end mb-6">
            <div>
              <h2 className="text-3xl font-bold mb-2">Featured APIs</h2>
              <p className="text-gray-400">Newly added, battle-tested endpoints</p>
            </div>
            <Link href="/docs" className="text-red-500 hover:text-red-400 font-medium flex items-center gap-1 text-sm">View all <ArrowRight size={14}/></Link>
          </div>

          <div className="space-y-4">
            {featuredApis.map((api, i) => (
              <div key={i} className="bg-[#0f0f11] border border-gray-800 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-gray-700 transition-colors">
                <div className="flex gap-4">
                  <div className="bg-red-500/10 p-3 rounded-xl h-fit">
                    <Box className="text-red-500" size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white mb-1">{api.title}</h3>
                    <p className="text-gray-400 text-sm">{api.desc}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 bg-[#050505] px-3 py-2 rounded-lg border border-gray-800 w-fit">
                  <span className="text-[10px] font-bold text-red-500 bg-red-500/10 px-2 py-0.5 rounded">GET</span>
                  <code className="text-sm font-mono text-gray-400">{api.endpoint}</code>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Community Section */}
        <div className="bg-[#0f0f11] border border-gray-800 p-8 rounded-3xl text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent"></div>
          <MessageSquare className="text-red-500 mx-auto mb-4" size={32} />
          <h3 className="text-2xl font-bold mb-2">Be the first voice here</h3>
          <p className="text-gray-400 text-sm mb-6 max-w-sm mx-auto">Share feedback, ideas or a request - the team reads every comment.</p>
          <button className="bg-red-600/20 text-red-400 border border-red-500/30 px-6 py-2.5 rounded-full font-semibold text-sm hover:bg-red-600/30 transition-colors">
            Write a comment
          </button>
        </div>
      </main>
    </div>
  );
}
