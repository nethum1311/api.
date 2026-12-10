import { useEffect, useState } from 'react';
import useSWR from 'swr';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import LiveNumber from '../components/LiveNumber';
import { Globe, Activity, Gauge, Clock, Server, Database, Layers, BarChart3, Zap, ShieldCheck, Users, Radio, RefreshCw } from 'lucide-react';

const fetcher = (u) => axios.get(u).then((r) => r.data);

const STATUS = {
  online: { label: 'Online', sub: 'All systems operational', color: 'text-green-400', ring: 'border-green-500/30', dot: 'bg-green-500' },
  degraded: { label: 'Degraded', sub: 'Some endpoints are slow or failing', color: 'text-yellow-400', ring: 'border-yellow-500/30', dot: 'bg-yellow-500' },
  maintenance: { label: 'Maintenance', sub: 'Scheduled work in progress', color: 'text-orange-400', ring: 'border-orange-500/30', dot: 'bg-orange-500' },
  down: { label: 'Offline', sub: 'We are working on it', color: 'text-red-400', ring: 'border-red-500/30', dot: 'bg-red-500' },
};

function uptimeText(start, now) {
  if (!start) return '…';
  let s = Math.max(0, Math.floor((now - new Date(start).getTime()) / 1000));
  const d = Math.floor(s / 86400); s %= 86400;
  const h = Math.floor(s / 3600); s %= 3600;
  const m = Math.floor(s / 60);
  return `${d}d ${h}h ${m}m`;
}

function Card({ icon: Icon, label, value, sub, accent = 'text-red-400 bg-red-500/10 border-red-500/20', children, className = '' }) {
  return (
    <div className={`glass-panel rounded-2xl p-5 border border-white/5 flex flex-col min-w-0 ${className}`}>
      <div className="flex items-start justify-between mb-4">
        <p className="text-[11px] font-mono font-bold tracking-[0.2em] text-gray-400 uppercase">{label}</p>
        <div className={`p-2 rounded-xl border ${accent}`}><Icon size={18} /></div>
      </div>
      <div className="text-2xl md:text-[26px] font-mono font-bold text-white truncate">{value}</div>
      {children}
      {sub && <p className="text-xs text-gray-500 mt-2 truncate">{sub}</p>}
    </div>
  );
}

export default function StatusPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { data, mutate, isValidating } = useSWR('/api/status', fetcher, { refreshInterval: 5000 });
  const { data: live } = useSWR('/api/stats', fetcher, { refreshInterval: 2000 });
  const [ping, setPing] = useState(null);
  const [now, setNow] = useState(Date.now());

  // Browser → server ping (3 පාරක් බලලා අඩුම එක)
  useEffect(() => {
    let alive = true;
    const measure = async () => {
      const times = [];
      for (let i = 0; i < 3; i++) {
        const t0 = performance.now();
        try { await fetch('/api/ping', { cache: 'no-store' }); times.push(performance.now() - t0); } catch (e) {}
      }
      if (alive && times.length) setPing(Math.round(Math.min(...times)));
    };
    measure();
    const t = setInterval(measure, 10000);
    const c = setInterval(() => setNow(Date.now()), 30000);
    return () => { alive = false; clearInterval(t); clearInterval(c); };
  }, []);

  const st = STATUS[data?.status] || STATUS.online;
  const day = data?.day;
  const pingColor = ping == null ? 'bg-gray-700' : ping < 300 ? 'bg-green-500' : ping < 800 ? 'bg-yellow-500' : 'bg-red-500';
  const maxHour = Math.max(1, ...(day?.hourly || []).map((h) => h.calls));
  const location = data ? [data.you.city, data.you.country].filter(Boolean).join(', ') || 'Unknown location' : '…';

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans flex">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <Navbar toggleSidebar={() => setIsSidebarOpen(true)} />

      <div className="flex-1 lg:ml-[280px] w-full min-w-0 pt-20 lg:pt-10 p-4 md:p-10">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <span className="relative flex w-3 h-3">
                <span className={`absolute inline-flex w-full h-full rounded-full opacity-60 animate-ping ${st.dot}`} />
                <span className={`relative inline-flex w-3 h-3 rounded-full ${st.dot}`} />
              </span>
              <h1 className="font-mono font-bold tracking-[0.25em] text-gray-300 text-sm md:text-base">LIVE SYSTEM STATUS</h1>
            </div>
            <button onClick={() => mutate()} aria-label="Refresh" className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-400 btn-press">
              <RefreshCw size={16} className={isValidating ? 'animate-spin' : ''} />
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
            <Card icon={Globe} label="Your IP" value={data?.you.ip || '…'} sub={location} accent="text-sky-400 bg-sky-500/10 border-sky-500/20" />
            <Card icon={Activity} label="Status" value={<span className={st.color}>{data ? st.label : '…'}</span>} sub={st.sub} accent={`${st.color} bg-white/5 ${st.ring}`} />
            <Card icon={Gauge} label="Ping" value={ping == null ? '…' : `${ping} ms`} sub="Browser to edge">
              <div className="h-2 rounded-full bg-white/5 mt-4 overflow-hidden">
                <div className={`h-full rounded-full transition-all duration-700 ${pingColor}`} style={{ width: ping == null ? '0%' : `${Math.max(8, 100 - Math.min(ping, 1500) / 15)}%` }} />
              </div>
            </Card>
            <Card icon={Clock} label="Uptime" value={uptimeText(data?.platformStart, now)} sub="Since platform start" accent="text-violet-400 bg-violet-500/10 border-violet-500/20" />
            <Card icon={Server} label="Edge Server" value={data?.edge.code || '…'} sub={data ? `${data.edge.city} · Edge network` : ''} accent="text-sky-400 bg-sky-500/10 border-sky-500/20" />
            <Card icon={Database} label="Database" value={<span className={data?.database.connected ? 'text-white' : 'text-red-400'}>{data ? (data.database.connected ? 'Connected' : 'Offline') : '…'}</span>} sub={data?.database.ms != null ? `Query time ${data.database.ms} ms` : ''} accent="text-green-400 bg-green-500/10 border-green-500/20" />
            <Card icon={Layers} label="API Endpoints" value={data?.endpoints.total ?? '…'} sub={data ? `${data.endpoints.categories} categories` : ''} />
            <Card icon={BarChart3} label="Requests 24h" value={day ? day.calls.toLocaleString() : '…'} sub={day ? `${day.errors.toLocaleString()} errors` : ''} accent="text-sky-400 bg-sky-500/10 border-sky-500/20" />
            <Card icon={Zap} label="Avg Response" value={day ? `${day.avgMs.toLocaleString()} ms` : '…'} sub="Last 24 hours" accent="text-yellow-400 bg-yellow-500/10 border-yellow-500/20" />
            <Card icon={ShieldCheck} label="Success Rate" value={day ? `${day.successRate}%` : '…'} sub="API calls, last 24h" accent="text-green-400 bg-green-500/10 border-green-500/20" />
            <Card icon={Radio} label="Total Calls" value={<LiveNumber value={live?.requests ?? data?.totalCalls} />} sub="All time · updates live" />
            <Card icon={Users} label="Developers" value={data ? data.users.toLocaleString() : '…'} sub="Registered accounts" accent="text-violet-400 bg-violet-500/10 border-violet-500/20" />
          </div>

          {/* පැයෙන් පැයට requests */}
          <div className="glass-panel rounded-2xl p-5 border border-white/5 mt-4">
            <div className="flex items-center justify-between mb-4">
              <p className="text-[11px] font-mono font-bold tracking-[0.2em] text-gray-400">TRAFFIC · LAST 24 HOURS</p>
              <p className="text-[11px] text-gray-500"><span className="inline-block w-2 h-2 rounded-sm bg-red-500 mr-1" />calls <span className="inline-block w-2 h-2 rounded-sm bg-white/30 ml-2 mr-1" />errors</p>
            </div>
            {!day || day.hourly.length === 0 ? (
              <p className="text-gray-600 text-sm text-center py-8">No traffic recorded yet.</p>
            ) : (
              <div className="flex items-end gap-1 h-32">
                {day.hourly.map((h) => (
                  <div key={h.hour} className="flex-1 flex flex-col justify-end h-full group relative" title={`${new Date(h.hour).getHours()}:00 · ${h.calls} calls, ${h.errors} errors`}>
                    <div className="w-full rounded-t bg-gradient-to-t from-red-800 to-red-500" style={{ height: `${(h.calls / maxHour) * 100}%`, minHeight: 2 }} />
                    {h.errors > 0 && <div className="w-full bg-white/30" style={{ height: `${(h.errors / maxHour) * 100}%`, minHeight: 2 }} />}
                  </div>
                ))}
              </div>
            )}
          </div>

          <p className="text-center text-[11px] text-gray-600 mt-6">Refreshes automatically every 5 seconds.</p>
        </div>
      </div>
    </div>
  );
}
