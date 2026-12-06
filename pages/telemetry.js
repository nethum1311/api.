import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { Menu, Cpu, HardDrive, Server, Activity } from 'lucide-react';
import { useRouter } from 'next/router';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

// Dummy Data (පස්සේ Live Data වලට වෙනස් කරමු)
const cpuData = [
  { time: '10:00', usage: 20 }, { time: '10:05', usage: 35 }, { time: '10:10', usage: 25 },
  { time: '10:15', usage: 60 }, { time: '10:20', usage: 45 }, { time: '10:25', usage: 30 },
];
const ramData = [
  { time: '10:00', usage: 55 }, { time: '10:05', usage: 58 }, { time: '10:10', usage: 56 },
  { time: '10:15', usage: 62 }, { time: '10:20', usage: 60 }, { time: '10:25', usage: 59 },
];

export default function Telemetry() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const savedUser = localStorage.getItem('shaggy_user');
    if (savedUser) setUser(JSON.parse(savedUser));
    else router.push('/login');
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('shaggy_user');
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans flex">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} user={user} onLogout={handleLogout} />

      <div className="flex-1 lg:ml-[280px] w-full overflow-hidden">
        <nav className="border-b border-gray-800/50 p-4 flex justify-between items-center bg-[#050505]/80 backdrop-blur-md sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden text-gray-400 hover:text-white"><Menu size={24} /></button>
            <h2 className="text-lg font-semibold text-gray-200 hidden sm:block">Server Telemetry</h2>
          </div>
        </nav>

        <main className="p-4 md:p-8 max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-[#0f0f13] p-6 rounded-2xl border border-gray-800">
              <div className="flex items-center gap-3 text-blue-400 mb-2"><Server size={20}/> Host OS</div>
              <div className="text-xl font-bold">Linux Node.js</div>
            </div>
            <div className="bg-[#0f0f13] p-6 rounded-2xl border border-gray-800">
              <div className="flex items-center gap-3 text-green-400 mb-2"><Activity size={20}/> Status</div>
              <div className="text-xl font-bold text-green-400">Online</div>
            </div>
            <div className="bg-[#0f0f13] p-6 rounded-2xl border border-gray-800">
              <div className="flex items-center gap-3 text-purple-400 mb-2"><HardDrive size={20}/> Region</div>
              <div className="text-xl font-bold">Tokyo, Japan</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* CPU Chart */}
            <div className="bg-[#0f0f13] p-6 rounded-2xl border border-gray-800">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold flex items-center gap-2"><Cpu size={18} className="text-orange-400"/> CPU Usage %</h3>
                <span className="text-sm text-gray-400">Live</span>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={cpuData}>
                    <defs>
                      <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="time" stroke="#52525b" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#52525b" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#141414', borderColor: '#333', borderRadius: '8px' }} />
                    <Area type="monotone" dataKey="usage" stroke="#f97316" strokeWidth={2} fillOpacity={1} fill="url(#colorCpu)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* RAM Chart */}
            <div className="bg-[#0f0f13] p-6 rounded-2xl border border-gray-800">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold flex items-center gap-2"><HardDrive size={18} className="text-purple-400"/> RAM Usage %</h3>
                <span className="text-sm text-gray-400">Live</span>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={ramData}>
                    <defs>
                      <linearGradient id="colorRam" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="time" stroke="#52525b" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#52525b" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#141414', borderColor: '#333', borderRadius: '8px' }} />
                    <Area type="monotone" dataKey="usage" stroke="#a855f7" strokeWidth={2} fillOpacity={1} fill="url(#colorRam)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
