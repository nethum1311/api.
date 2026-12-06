import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { Menu, AlertCircle, CheckCircle, Info } from 'lucide-react';
import { useRouter } from 'next/router';

const dummyLogs = [
  { id: 1, type: 'success', msg: 'GET /sinhalasub/search - 200 OK', time: 'Just now', ip: '192.168.1.1' },
  { id: 2, type: 'error', msg: 'GET /api/facebook/dl - 500 Internal Error', time: '2 mins ago', ip: '192.168.1.5' },
  { id: 3, type: 'info', msg: 'New user registered: nethum', time: '10 mins ago', ip: '192.168.1.10' },
  { id: 4, type: 'success', msg: 'GET /api/ytmp3 - 200 OK', time: '15 mins ago', ip: '192.168.1.12' },
];

export default function Logs() {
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
            <h2 className="text-lg font-semibold text-gray-200 hidden sm:block">Live Request Logs</h2>
          </div>
        </nav>

        <main className="p-4 md:p-8 max-w-5xl mx-auto">
          <div className="bg-[#0f0f13] rounded-2xl border border-gray-800 overflow-hidden">
            <div className="p-5 border-b border-gray-800 flex justify-between items-center">
              <h3 className="font-bold">Recent Activity</h3>
              <span className="text-xs bg-green-500/10 text-green-400 px-2 py-1 rounded border border-green-500/20">Live Updates On</span>
            </div>
            
            <div className="divide-y divide-gray-800/50">
              {dummyLogs.map((log) => (
                <div key={log.id} className="p-4 flex items-center justify-between hover:bg-gray-800/20 transition-colors">
                  <div className="flex items-center gap-4">
                    {log.type === 'success' && <CheckCircle size={18} className="text-green-500" />}
                    {log.type === 'error' && <AlertCircle size={18} className="text-red-500" />}
                    {log.type === 'info' && <Info size={18} className="text-blue-500" />}
                    <div>
                      <p className="text-sm text-gray-200 font-mono">{log.msg}</p>
                      <p className="text-xs text-gray-500">{log.time} • IP: {log.ip}</p>
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded ${log.type === 'error' ? 'bg-red-500/10 text-red-400' : 'bg-gray-800 text-gray-400'}`}>
                    {log.type.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
