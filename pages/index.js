import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { Menu, Activity, Zap, Users, Server, TrendingUp, Trophy } from 'lucide-react';
import { useRouter } from 'next/router';
import { LineChart, Line, ResponsiveContainer } from 'recharts';

// Graph වලට dummy data (පස්සේ DB එකෙන් ගන්න පුළුවන්)
const chartData = [
  { v: 10 }, { v: 25 }, { v: 15 }, { v: 40 }, { v: 30 }, { v: 60 }, { v: 45 }
];
const chartData2 = [
  { v: 30 }, { v: 20 }, { v: 50 }, { v: 35 }, { v: 70 }, { v: 50 }, { v: 80 }
];

export default function Home() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const savedUser = localStorage.getItem('shaggy_user');
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('shaggy_user');
    setUser(null);
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-[#08080a] text-white font-sans flex">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} user={user} onLogout={handleLogout} />

      {/* Main Content */}
      <div className="flex-1 lg:ml-72 transition-all duration-300">
        {/* Top Navbar */}
        <nav className="border-b border-gray-800 p-4 flex justify-between items-center bg-[#0f0f13]/80 backdrop-blur-md sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden text-gray-400 hover:text-white">
              <Menu size={24} />
            </button>
            <h2 className="text-lg font-semibold text-gray-200 hidden sm:block">Dashboard Overview</h2>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-gray-800 border border-gray-700 px-4 py-1.5 rounded-full text-sm flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              <span className="text-gray-300">API Online</span>
            </div>
            {user && (
              <div className="bg-blue-600/20 border border-blue-500/30 text-blue-400 px-4 py-1.5 rounded-full text-sm font-medium">
                {user.username} ({user.requestsRemaining})
              </div>
            )}
          </div>
        </nav>

        <main className="p-6 max-w-7xl mx-auto">
          {/* Hero Section */}
          <div className="mb-10">
            <h1 className="text-4xl md:text-5xl font-extrabold mb-4 tracking-tight">
              SHAGGY API.<br/>
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
                Your API Gateway.
              </span>
            </h1>
            <p className="text-gray-400 max-w-2xl">
              Sign in to get your personal API key with 150 free starter requests. Stream movies, search cartoons, and download media from fast JSON endpoints.
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {/* Card 1 */}
            <div className="bg-[#121216] p-5 rounded-2xl border border-gray-800 relative overflow-hidden group hover:border-blue-500/50 transition-colors">
              <div className="flex justify-between items-start mb-4 relative z-10">
                <div className="flex items-center gap-2 text-gray-400"><Activity size={18} /> Live Stats</div>
                <span className="bg-green-500/10 text-green-400 text-xs px-2 py-1 rounded-md border border-green-500/20">● LIVE</span>
              </div>
              <p className="text-gray-400 text-sm mb-1 relative z-10">All-Time Requests</p>
              <h3 className="text-3xl font-bold relative z-10">804.1K</h3>
              <div className="absolute bottom-0 left-0 w-full h-16 opacity-30 group-hover:opacity-50 transition-opacity">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}><Line type="monotone" dataKey="v" stroke="#eab308" strokeWidth={2} dot={false} /></LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Card 2 */}
            <div className="bg-[#121216] p-5 rounded-2xl border border-gray-800 relative overflow-hidden group hover:border-orange-500/50 transition-colors">
              <div className="flex justify-between items-start mb-4 relative z-10">
                <div className="flex items-center gap-2 text-gray-400"><Zap size={18} /> 24h Volume</div>
              </div>
              <p className="text-gray-400 text-sm mb-1 relative z-10">Today's Requests</p>
              <h3 className="text-3xl font-bold relative z-10">2.4K</h3>
              <div className="absolute bottom-0 left-0 w-full h-16 opacity-30 group-hover:opacity-50 transition-opacity">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData2}><Line type="monotone" dataKey="v" stroke="#f97316" strokeWidth={2} dot={false} /></LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Card 3 */}
            <div className="bg-[#121216] p-5 rounded-2xl border border-gray-800 relative overflow-hidden group hover:border-purple-500/50 transition-colors">
              <div className="flex items-center gap-2 text-gray-400 mb-4 relative z-10"><Users size={18} /> Developers</div>
              <p className="text-gray-400 text-sm mb-1 relative z-10">Total Users</p>
              <h3 className="text-3xl font-bold relative z-10">141</h3>
              <div className="absolute bottom-0 left-0 w-full h-16 opacity-30 group-hover:opacity-50 transition-opacity">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}><Line type="monotone" dataKey="v" stroke="#8b5cf6" strokeWidth={2} dot={false} /></LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Card 4 */}
            <div className="bg-[#121216] p-5 rounded-2xl border border-gray-800 relative overflow-hidden group hover:border-green-500/50 transition-colors">
              <div className="flex items-center gap-2 text-gray-400 mb-4 relative z-10"><Server size={18} /> Node Health</div>
              <p className="text-gray-400 text-sm mb-1 relative z-10">Success Rate & CPU</p>
              <h3 className="text-3xl font-bold relative z-10">100.0%</h3>
              <p className="text-xs text-gray-500 mt-1 relative z-10">Live CPU: 47.1% · RAM: 65%</p>
              <div className="absolute bottom-0 left-0 w-full h-16 opacity-30 group-hover:opacity-50 transition-opacity">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData2}><Line type="monotone" dataKey="v" stroke="#22c55e" strokeWidth={2} dot={false} /></LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Top Endpoints Section */}
          <div className="bg-[#121216] rounded-2xl border border-gray-800 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-gray-800 p-2 rounded-lg"><Trophy size={20} className="text-yellow-500" /></div>
              <div>
                <h3 className="text-xl font-bold">Top 3 Requested Endpoints (24h)</h3>
                <p className="text-sm text-gray-400">Most called API routes in the last 24 hours</p>
              </div>
            </div>

            <div className="space-y-4">
              {/* Top 1 */}
              <div className="bg-gradient-to-r from-yellow-500/10 to-transparent border border-yellow-500/20 rounded-xl p-4 relative overflow-hidden">
                <div className="flex justify-between items-center mb-2 relative z-10">
                  <div className="flex items-center gap-2">
                    <span className="bg-yellow-500 text-black text-xs font-bold px-2 py-1 rounded">#1</span>
                    <span className="font-mono text-yellow-500 font-semibold">/sinhalacartoons/search</span>
                  </div>
                  <span className="text-sm text-gray-400">667 requests (46.1%)</span>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-2 relative z-10">
                  <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '46.1%' }}></div>
                </div>
              </div>

              {/* Top 2 */}
              <div className="bg-gray-800/30 border border-gray-700 rounded-xl p-4">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <span className="bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded">#2</span>
                    <span className="font-mono text-blue-400 font-semibold">/sinhalasub/search</span>
                  </div>
                  <span className="text-sm text-gray-400">107 requests (7.4%)</span>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-2">
                  <div className="bg-blue-500 h-2 rounded-full" style={{ width: '7.4%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
