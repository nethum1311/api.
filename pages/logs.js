import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { AlertCircle, CheckCircle, Info, RefreshCw } from 'lucide-react';
import { useRouter } from 'next/router';
import useSWR from 'swr';
import axios from 'axios';

const fetcher = (url) => axios.get(url).then(res => res.data);

export default function Logs() {
  const router = useRouter();
  const [user, setUser] = useState(null);

  // SWR පාවිච්චි කරලා තත්පර 3න් 3ට ලොග්ස් අප්ඩේට් කරනවා (Real-time)
  const { data: logs, error } = useSWR('/api/admin/logs', fetcher, { refreshInterval: 3000 });

  useEffect(() => {
    axios.get('/api/auth/me')
      .then(res => setUser(res.data))
      .catch(() => router.push('/login'));
  }, [router]);

  if (!user) return <div className="min-h-screen bg-[#050505]"></div>;

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans pb-20">
      <Navbar />
      
      <main className="pt-32 px-4 max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Live Request Logs</h1>
            <p className="text-gray-400 text-sm">Real-time API activity tracking.</p>
          </div>
          <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/20 px-4 py-2 rounded-full">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            <span className="text-xs font-bold text-green-400">LIVE UPDATING</span>
          </div>
        </div>

        <div className="glass-panel rounded-2xl border border-gray-800 overflow-hidden">
          <div className="p-5 border-b border-gray-800 flex justify-between items-center bg-[#0a0a0a]/50">
            <h3 className="font-bold text-lg">Recent Activity</h3>
            <RefreshCw size={16} className="text-gray-500 animate-spin" />
          </div>
          
          <div className="divide-y divide-gray-800/50">
            {!logs && <div className="p-10 text-center text-gray-500">Loading logs...</div>}
            
            {logs && logs.length === 0 && (
              <div className="p-10 text-center text-gray-500">No logs found yet. Make an API request!</div>
            )}

            {logs && logs.map((log, index) => (
              <div key={log._id || index} className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors duration-300">
                <div className="flex items-center gap-4">
                  <div className="p-2 rounded-lg bg-green-500/10">
                    <CheckCircle size={18} className="text-green-500" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-200 font-mono">
                      GET <span className="text-red-400">/{log.endpoint || 'unknown'}</span>
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(log.timestamp).toLocaleString()} • IP: {log.ip || 'Unknown'}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold text-green-400 bg-green-500/10 px-3 py-1 rounded-lg border border-green-500/20">
                  200 OK
                </span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
