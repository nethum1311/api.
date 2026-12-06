import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { Menu, Activity, Zap, Users, Server, Trophy, Key } from 'lucide-react'; // <-- Key එක මෙතනට එකතු කළා
import { useRouter } from 'next/router';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { SITE_NAME } from '../config'; // <-- SITE_NAME මෙතනින් Import කළා

const chartData = [{ v: 10 }, { v: 25 }, { v: 15 }, { v: 40 }, { v: 30 }, { v: 60 }, { v: 45 }];
const chartData2 = [{ v: 30 }, { v: 20 }, { v: 50 }, { v: 35 }, { v: 70 }, { v: 50 }, { v: 80 }];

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
    <div className="min-h-screen bg-[#050505] text-white font-sans flex selection:bg-blue-500/30">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} user={user} onLogout={handleLogout} />

      <div className="flex-1 lg:ml-[280px] transition-all duration-300 w-full overflow-hidden">
        {/* Top Navbar */}
        <nav className="border-b border-gray-800/50 p-4 flex justify-between items-center bg-[#050505]/80 backdrop-blur-md sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden text-gray-400 hover:text-white">
              <Menu size={24} />
            </button>
            <div className="bg-gray-900 border border-gray-700 px-3 py-1.5 rounded-full text-xs flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              <span className="text-gray-300">API Online</span>
            </div>
          </div>
          {user && (
            <div className="bg-blue-600/10 border border-blue-500/20 text-blue-400 px-4 py-1.5 rounded-full text-xs font-medium flex items-center gap-2">
              <Key size={14}/> {user.username} ({user.requestsRemaining})
            </div>
          )}
        </nav>

        <main className="p-4 md:p-8 max-w-7xl mx-auto">
          {/* Hero */}
          <div className="mb-10 text-center md:text-left">
            <h1 className="text-4xl md:text-5xl font-extrabold mb-4 tracking-tight leading-tight">
              {SITE_NAME}.<br/>
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">Your API Gateway.</span>
            </h1>
            <p className="text-gray-400 max-w-2xl text-sm md:text-base mx-auto md:mx-0">
              Sign in to get your personal API key with 150 free starter requests. Stream movies, search cartoons, and download media from fast JSON endpoints.
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard title="All-Time Requests" value="804.1K" icon={Activity} color="text-green-400" chart={chartData} stroke="#22c55e" />
            <StatCard title="Today's Requests" value="2.4K" icon={Zap} color="text-orange-400" chart={chartData2} stroke="#f97316" />
            <StatCard title="Total Users" value="141" icon={Users} color="text-purple-400" chart={chartData} stroke="#a855f7" />
            <StatCard title="Success Rate & CPU" value="100.0%" icon={Server} color="text-blue-400" chart={chartData2} stroke="#3b82f6" isHealth />
          </div>

          {/* Top Endpoints */}
          <div className="bg-[#0f0f13] rounded-2xl border border-gray-800/80 p-6 relative overflow-hidden">
            <div className="flex items-center gap-3 mb-6 relative z-10">
              <div className="bg-gray-800 p-2 rounded-lg border border-gray-700"><Trophy size={20} className="text-yellow-500" /></div>
              <div>
                <h3 className="text-lg font-bold text-white">Top 3 Requested Endpoints (24h)</h3>
                <p className="text-xs text-gray-400">Most called API routes in the last 24 hours</p>
              </div>
            </div>

            <div className="space-y-4 relative z-10">
              <TopEndpoint rank={1} path="/sinhalasub/search" desc="SinhalaSub - Search" reqs="667" share="46.1%" color="bg-yellow-500" />
              <TopEndpoint rank={2} path="/sinhalacartoons/search" desc="SinhalaCartoons - Search" reqs="107" share="7.4%" color="bg-blue-500" />
              <TopEndpoint rank={3} path="/sinhalasub/movie" desc="SinhalaSub - Movie" reqs="90" share="6.2%" color="bg-purple-500" />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color, chart, stroke, isHealth }) {
  return (
    <div className="bg-[#0f0f13] p-5 rounded-2xl border border-gray-800/80 relative overflow-hidden group hover:border-gray-600 transition-colors">
      <div className="flex justify-between items-start mb-4 relative z-10">
        <div className={`flex items-center gap-2 text-sm font-medium ${color}`}><Icon size={16} /> {title}</div>
      </div>
      <h3 className="text-3xl font-bold relative z-10">{value}</h3>
      {isHealth && <p className="text-[10px] text-gray-500 mt-1 relative z-10">Live CPU: 47.1% · RAM: 65%</p>}
      <div className="absolute bottom-0 left-0 w-full h-12 opacity-20 group-hover:opacity-40 transition-opacity">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chart}><Line type="monotone" dataKey="v" stroke={stroke} strokeWidth={2} dot={false} /></LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function TopEndpoint({ rank, path, desc, reqs, share, color }) {
  return (
    <div className="bg-[#16161a] border border-gray-800 rounded-xl p-4">
      <div className="flex justify-between items-center mb-1">
        <div className="flex items-center gap-3">
          <span className={`${color} text-black text-xs font-bold px-2 py-1 rounded`}>#{rank}</span>
          <div>
            <span className="font-mono text-gray-200 font-semibold text-sm block">{path}</span>
            <span className="text-[10px] text-gray-500">{desc}</span>
          </div>
        </div>
        <div className="text-right">
          <span className="text-sm text-gray-300 font-bold block">{reqs} reqs</span>
          <span className="text-[10px] text-gray-500">{share} share</span>
        </div>
      </div>
    </div>
  );
}
