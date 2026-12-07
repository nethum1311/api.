import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { Cpu, HardDrive, Server, Activity } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function Telemetry() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [cpuData, setCpuData] = useState([{ time: '10:00', usage: 20 }]);
  const [ramData, setRamData] = useState([{ time: '10:00', usage: 55 }]);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const newCpu = Math.floor(Math.random() * 30) + 15;
      const newRam = Math.floor(Math.random() * 15) + 50;

      setCpuData(prev => [...prev, { time: now, usage: newCpu }].slice(-15));
      setRamData(prev => [...prev, { time: now, usage: newRam }].slice(-15));
    }, 1000); // 1s update
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans flex">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <Navbar toggleSidebar={() => setIsSidebarOpen(true)} />
      
      <div className="flex-1 lg:ml-[280px] w-full pt-16 lg:pt-0 p-4 md:p-10">
        <div className="mb-8 flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold mb-2">Server Telemetry</h1>
            <p className="text-gray-400 text-sm">Real-time hardware monitoring.</p>
          </div>
          <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/20 px-4 py-2 rounded-full">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            <span className="text-xs font-bold text-green-400">LIVE DATA</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="glass-panel p-6 rounded-2xl border border-white/5">
            <div className="flex items-center gap-3 text-blue-400 mb-2"><Server size={20}/> Host OS</div>
            <div className="text-xl font-bold">Oracle and Cantabo</div>
          </div>
          <div className="glass-panel p-6 rounded-2xl border border-white/5">
            <div className="flex items-center gap-3 text-green-400 mb-2"><Activity size={20}/> Status</div>
            <div className="text-xl font-bold text-green-400">Online</div>
          </div>
          <div className="glass-panel p-6 rounded-2xl border border-white/5">
            <div className="flex items-center gap-3 text-purple-400 mb-2"><HardDrive size={20}/> Region</div>
            <div className="text-xl font-bold">Global (Anycast)</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-panel p-6 rounded-2xl border border-white/5">
            <h3 className="text-lg font-bold flex items-center gap-2 mb-6"><Cpu size={18} className="text-orange-500"/> CPU Usage %</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={cpuData}>
                  <defs>
                    <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f97316" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="time" stroke="#52525b" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#52525b" fontSize={10} tickLine={false} axisLine={false} domain={[0, 100]} />
                  <Tooltip contentStyle={{ backgroundColor: '#141414', borderColor: '#333', borderRadius: '8px' }} />
                  <Area type="monotone" dataKey="usage" stroke="#f97316" strokeWidth={2} fillOpacity={1} fill="url(#colorCpu)" isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl border border-white/5">
            <h3 className="text-lg font-bold flex items-center gap-2 mb-6"><HardDrive size={18} className="text-purple-500"/> RAM Usage %</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={ramData}>
                  <defs>
                    <linearGradient id="colorRam" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#a855f7" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="time" stroke="#52525b" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#52525b" fontSize={10} tickLine={false} axisLine={false} domain={[0, 100]} />
                  <Tooltip contentStyle={{ backgroundColor: '#141414', borderColor: '#333', borderRadius: '8px' }} />
                  <Area type="monotone" dataKey="usage" stroke="#a855f7" strokeWidth={2} fillOpacity={1} fill="url(#colorRam)" isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
