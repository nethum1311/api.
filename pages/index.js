import { Server, Activity, Users, Zap, Key } from 'lucide-react';
import Link from 'next/link';
import { SITE_NAME, SITE_OWNER, SITE_DOMAIN } from '../config';

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans">
      {/* Navbar */}
      <nav className="border-b border-gray-800 p-4 flex justify-between items-center bg-[#111]">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 p-2 rounded-lg"><Server size={20} /></div>
          <h1 className="text-xl font-bold">{SITE_NAME}</h1>
        </div>
        <div className="flex gap-4">
          <Link href="/docs" className="bg-gray-800 px-4 py-2 rounded-lg text-sm hover:bg-gray-700">API Docs</Link>
          <button className="bg-blue-600 px-4 py-2 rounded-lg text-sm flex items-center gap-2">
            <Key size={16} /> {SITE_OWNER}
          </button>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto p-6 mt-10">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-extrabold mb-4">
            <span className="text-white">{SITE_NAME}.</span> <span className="text-blue-500">Your API Gateway.</span>
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Sign in to get your personal API key. Stream movies, search anime, fetch news, download media from fast JSON endpoints.
          </p>
          <div className="mt-6 text-sm text-green-400 bg-green-400/10 inline-block px-4 py-2 rounded-full border border-green-400/20">
            Domain: {SITE_DOMAIN} | Owner: {SITE_OWNER}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#141414] p-6 rounded-2xl border border-gray-800">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2 text-gray-400"><Activity size={20} /> Live Stats</div>
              <span className="bg-green-500/20 text-green-400 text-xs px-2 py-1 rounded-full">● LIVE</span>
            </div>
            <p className="text-gray-400 text-sm">All-Time Requests</p>
            <h3 className="text-3xl font-bold mt-1">803.7K</h3>
          </div>

          <div className="bg-[#141414] p-6 rounded-2xl border border-gray-800">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2 text-gray-400"><Zap size={20} /> 24h Volume</div>
            </div>
            <p className="text-gray-400 text-sm">Today's Requests</p>
            <h3 className="text-3xl font-bold mt-1">1.9K</h3>
          </div>

          <div className="bg-[#141414] p-6 rounded-2xl border border-gray-800">
            <div className="flex items-center gap-2 text-gray-400 mb-4"><Users size={20} /> Developers</div>
            <p className="text-gray-400 text-sm">Total Users</p>
            <h3 className="text-3xl font-bold mt-1">140</h3>
          </div>

          <div className="bg-[#141414] p-6 rounded-2xl border border-gray-800">
            <div className="flex items-center gap-2 text-gray-400 mb-4"><Server size={20} /> Node Health</div>
            <p className="text-gray-400 text-sm">Success Rate & CPU</p>
            <h3 className="text-3xl font-bold mt-1">100.0%</h3>
            <p className="text-sm text-gray-500 mt-2">Live CPU: 47.1% · RAM: 65%</p>
          </div>
        </div>
      </main>
    </div>
  );
}
