import { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { useRouter } from 'next/router';
import axios from 'axios';
import { ShieldAlert, Search, MessageSquare, Plus, LogOut, Loader2, CheckCircle, Users, Wifi, Activity, Globe, RefreshCw, MapPin, Smartphone, ExternalLink } from 'lucide-react';

const HEALTH_EVERY = 30; // seconds
const MONITOR_EVERY = 15000;

const flag = (cc) => (cc && cc.length === 2 ? String.fromCodePoint(...[...cc.toUpperCase()].map((c) => 127397 + c.charCodeAt(0))) : '🌐');
const ago = (d) => {
  if (!d) return '—';
  const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};
const STATUS = {
  up: { dot: 'bg-green-500', text: 'text-green-400', label: 'UP' },
  slow: { dot: 'bg-yellow-500', text: 'text-yellow-400', label: 'SLOW' },
  warn: { dot: 'bg-orange-500', text: 'text-orange-400', label: 'ERROR' },
  down: { dot: 'bg-red-500', text: 'text-red-400', label: 'DOWN' },
};

export default function AdminPanel() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user, loading } = useAuth();
  const router = useRouter();
  const { toast, confirm, prompt } = useToast();

  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState('');
  const [fetching, setFetching] = useState(true);

  const [monitor, setMonitor] = useState(null);
  const [health, setHealth] = useState(null);
  const [pinging, setPinging] = useState(false);
  const [countdown, setCountdown] = useState(HEALTH_EVERY);
  const [sideTab, setSideTab] = useState('logins');

  const isAdmin = user && user.role === 'admin';

  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) router.push('/dashboard');
  }, [user, loading, router]);

  const fetchData = useCallback(async () => {
    setFetching(true);
    const [u, o, r] = await Promise.all([
      axios.get('/api/admin/users').catch(() => ({ data: [] })),
      axios.get('/api/admin/orders').catch(() => ({ data: [] })),
      axios.get('/api/admin/reports').catch(() => ({ data: [] })),
    ]);
    setUsers(u.data || []); setOrders(o.data || []); setReports(r.data || []);
    setFetching(false);
  }, []);

  const fetchMonitor = useCallback(async () => {
    try { const r = await axios.get('/api/admin/monitor'); setMonitor(r.data); } catch (e) {}
  }, []);

  const runHealth = useCallback(async (force = false) => {
    setPinging(true);
    try { const r = await axios.get(`/api/admin/health${force ? '?force=1' : ''}`); setHealth(r.data); }
    catch (e) { toast.error('Health check failed to run.'); }
    setPinging(false);
    setCountdown(HEALTH_EVERY);
  }, [toast]);

  // පළමු load එක
  useEffect(() => {
    if (!isAdmin) return;
    fetchData(); fetchMonitor(); runHealth();
    const m = setInterval(fetchMonitor, MONITOR_EVERY);
    return () => clearInterval(m);
  }, [isAdmin, fetchData, fetchMonitor, runHealth]);

  // හැම තත්පර 30කටම endpoints ping කරනවා
  useEffect(() => {
    if (!isAdmin) return;
    const t = setInterval(() => setCountdown((c) => (c > 0 ? c - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin && countdown === 0 && !pinging) runHealth();
  }, [countdown, isAdmin, pinging, runHealth]);

  // Endpoint එකක් down වුණොත් notification එකක්
  const [lastDown, setLastDown] = useState('');
  useEffect(() => {
    if (!health) return;
    const down = health.results.filter((r) => r.status === 'down').map((r) => r.name);
    const key = down.join(',');
    if (down.length && key !== lastDown) toast.error(`${down.length} endpoint(s) down: ${down.slice(0, 3).join(', ')}${down.length > 3 ? '…' : ''}`, 'Endpoint alert');
    setLastDown(key);
  }, [health]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleAddCoins = async (userId, currentCoins) => {
    const amount = await prompt({ title: 'Add coins', message: `Current coins: ${currentCoins}`, placeholder: 'Amount to add', inputType: 'number', confirmText: 'Add' });
    if (!amount || isNaN(amount)) return;
    try {
      await axios.post('/api/admin/users', { userId, amount: parseInt(amount) });
      toast.success(`${amount} coins added.`, 'Coins updated');
      fetchData();
    } catch (error) { toast.error('Failed to add coins.'); }
  };

  const handleForceLogout = async (userId) => {
    if (!(await confirm({ title: 'Log out this user?', message: 'They will be signed out immediately.', confirmText: 'Log out', danger: true }))) return;
    try {
      await axios.post('/api/admin/logout-user', { userId });
      toast.success('User has been logged out.');
      fetchMonitor();
    } catch (error) { toast.error('Failed to log out user.'); }
  };

  const handleApproveOrder = async (orderId) => {
    try {
      await axios.post('/api/admin/approve-order', { orderId });
      toast.success('Order approved and coins added.', 'Approved');
      fetchData();
    } catch (error) { toast.error('Failed to approve order.'); }
  };

  const copyIp = (ip) => { navigator.clipboard.writeText(ip); toast.info(ip, 'IP copied'); };

  const filteredUsers = users.filter((u) => u.username?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase()) || u.lastIp?.includes(search));
  const onlineIds = new Set((monitor?.online || []).map((o) => String(o._id)));

  if (loading || !isAdmin) return <div className="min-h-screen bg-[#050505] flex justify-center items-center"><Loader2 className="animate-spin text-red-500" size={40} /></div>;

  const sum = health?.summary;
  const stats = [
    { icon: Users, label: 'Total users', val: monitor?.stats.totalUsers ?? '…', color: 'text-white' },
    { icon: Activity, label: 'Active accounts', val: monitor?.stats.activeAccounts ?? '…', color: 'text-green-400' },
    { icon: Wifi, label: 'Online now', val: monitor?.stats.online ?? '…', color: 'text-blue-400' },
    { icon: Globe, label: 'Endpoints up', val: sum ? `${sum.up}/${sum.total}` : '…', color: sum && sum.down ? 'text-red-400' : 'text-green-400' },
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans flex">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <Navbar toggleSidebar={() => setIsSidebarOpen(true)} />

      <div className="flex-1 lg:ml-[280px] w-full min-w-0 pt-20 lg:pt-8 p-4 md:p-8">
        <div className="flex items-center gap-3 mb-6">
          <ShieldAlert className="text-red-500" size={30} />
          <h1 className="text-2xl md:text-3xl font-bold">Admin Control Panel</h1>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 mb-6">
          {stats.map((s) => (
            <div key={s.label} className="glass-panel p-4 rounded-2xl border border-white/5">
              <div className="flex items-center gap-2 text-gray-500 text-xs mb-1"><s.icon size={14} /> {s.label}</div>
              <p className={`text-2xl font-black ${s.color}`}>{s.val}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-6">
          {/* ── Main column ── */}
          <div className="min-w-0">
            <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
              {[
                ['users', `Users (${users.length})`],
                ['endpoints', `Endpoints${sum ? ` (${sum.up}/${sum.total})` : ''}`],
                ['orders', `Orders (${orders.length})`],
                ['reports', `Reports (${reports.length})`],
              ].map(([id, label]) => (
                <button key={id} onClick={() => setActiveTab(id)} className={`shrink-0 px-5 py-2 rounded-xl font-bold text-sm btn-press ${activeTab === id ? 'bg-red-600 text-white' : 'bg-white/5 text-gray-400'}`}>{label}</button>
              ))}
            </div>

            {activeTab === 'users' && (
              <>
                <div className="relative max-w-md mb-5">
                  <Search className="absolute left-4 top-3 text-gray-500" size={18} />
                  <input type="text" placeholder="Search name, email or IP…" value={search} onChange={(e) => setSearch(e.target.value)} className="w-full bg-black/50 border border-gray-800 rounded-xl py-2.5 pl-11 pr-4 text-sm focus:border-red-500 outline-none" />
                </div>
                {fetching ? <Spinner /> : (
                  <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">
                    {filteredUsers.length === 0 && <p className="text-gray-500 col-span-full">No users found.</p>}
                    {filteredUsers.map((u) => (
                      <div key={u._id} className="glass-panel p-5 rounded-2xl border border-white/5">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="relative">
                            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-red-600 to-red-900 flex items-center justify-center font-bold">{u.username?.charAt(0).toUpperCase()}</div>
                            {onlineIds.has(String(u._id)) && <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-green-500 border-2 border-[#0f0f11]" />}
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-bold truncate">{u.username}</h3>
                            <p className="text-xs text-gray-400 truncate">{u.email}</p>
                          </div>
                        </div>
                        <div className="text-[11px] text-gray-500 space-y-1 mb-3">
                          <p className="flex items-center gap-1.5"><MapPin size={11} /> {u.lastIp ? <button onClick={() => copyIp(u.lastIp)} className="font-mono text-gray-300 hover:text-white">{u.lastIp}</button> : '—'} {u.lastCountry && <span>{flag(u.lastCountry)} {u.lastCity || ''}</span>}</p>
                          <p className="flex items-center gap-1.5"><Activity size={11} /> Seen {ago(u.lastSeen)}</p>
                        </div>
                        <div className="bg-black/50 p-3 rounded-xl mb-3 flex justify-between items-center border border-white/5">
                          <span className="text-sm text-gray-400">Coins</span>
                          <span className="font-bold text-green-400 text-lg">{u.requestsRemaining}</span>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => handleAddCoins(u._id, u.requestsRemaining)} className="flex-1 bg-red-600/20 text-red-400 border border-red-500/30 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 btn-press"><Plus size={14} /> Add Coins</button>
                          {u.email?.toLowerCase() !== user.email?.toLowerCase() && (
                            <button onClick={() => handleForceLogout(u._id)} className="flex-1 bg-orange-600/20 text-orange-400 border border-orange-500/30 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 btn-press"><LogOut size={14} /> Logout</button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {activeTab === 'endpoints' && (
              <div>
                <div className="glass-panel p-4 rounded-2xl border border-white/5 mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex gap-4 text-sm">
                    <span className="text-green-400 font-bold">{sum?.up ?? 0} up</span>
                    <span className="text-orange-400 font-bold">{sum?.warn ?? 0} error</span>
                    <span className="text-red-400 font-bold">{sum?.down ?? 0} down</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-500">{pinging ? 'Pinging…' : `Next ping in ${countdown}s`}</span>
                    <button onClick={() => runHealth(true)} disabled={pinging} className="bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 btn-press disabled:opacity-50"><RefreshCw size={13} className={pinging ? 'animate-spin' : ''} /> Ping now</button>
                  </div>
                </div>
                {!health ? <Spinner /> : (
                  <div className="glass-panel rounded-2xl border border-white/5 divide-y divide-white/5 overflow-hidden">
                    {health.results.map((r) => {
                      const s = STATUS[r.status] || STATUS.down;
                      return (
                        <div key={r.path} className="flex items-center gap-3 p-3.5">
                          <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${s.dot} ${r.status !== 'up' ? 'animate-pulse' : ''}`} />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold truncate">{r.name}</p>
                            <p className="text-[11px] text-gray-500 font-mono truncate">{r.path}{r.status !== 'up' && r.message ? ` · ${r.message}` : ''}</p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className={`text-xs font-bold ${s.text}`}>{s.label}</p>
                            <p className="text-[11px] text-gray-500">{r.ms ? `${r.ms} ms` : '—'}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
                {health && <p className="text-[11px] text-gray-600 mt-2">Last checked {ago(health.checkedAt)}</p>}
              </div>
            )}

            {activeTab === 'orders' && (fetching ? <Spinner /> : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {orders.length === 0 && <p className="text-gray-500 col-span-full">No pending orders.</p>}
                {orders.map((order) => (
                  <div key={order._id} className="glass-panel p-5 rounded-2xl border border-white/5">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-bold text-lg mb-1">{order.packageName}</h3>
                        <p className="text-gray-400 text-sm">{order.name} ({order.email})</p>
                      </div>
                      <span className={`px-3 py-1 rounded-lg text-xs font-bold ${order.status === 'Approved' ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'}`}>{order.status}</span>
                    </div>
                    {order.receiptBase64 && <img src={order.receiptBase64} alt="Receipt" className="w-full h-40 object-contain bg-black rounded-xl mb-4 border border-white/10" />}
                    {order.status === 'Pending' && (
                      <button onClick={() => handleApproveOrder(order._id)} className="w-full bg-green-600 py-2 rounded-xl text-sm font-bold btn-press flex justify-center items-center gap-2"><CheckCircle size={16} /> Approve Payment</button>
                    )}
                  </div>
                ))}
              </div>
            ))}

            {activeTab === 'reports' && (fetching ? <Spinner /> : (
              <div className="grid gap-4">
                {reports.length === 0 && <p className="text-gray-500">No error reports.</p>}
                {reports.map((report) => (
                  <div key={report._id} className="glass-panel p-5 rounded-2xl flex gap-4 border border-white/5">
                    <div className="bg-red-500/10 p-3 rounded-xl h-fit"><MessageSquare className="text-red-500" size={20} /></div>
                    <div>
                      <h3 className="font-bold text-red-400">{report.email}</h3>
                      <p className="text-gray-300 mt-1 text-sm">{report.message}</p>
                      <p className="text-xs text-gray-500 mt-2">{new Date(report.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* ── Side panel: IP tracker + online users ── */}
          <aside className="xl:sticky xl:top-6 h-fit glass-panel rounded-2xl border border-white/5 overflow-hidden">
            <div className="flex border-b border-white/5">
              {[['logins', 'IP Tracker'], ['online', `Online (${monitor?.stats.online ?? 0})`]].map(([id, label]) => (
                <button key={id} onClick={() => setSideTab(id)} className={`flex-1 py-3 text-sm font-bold ${sideTab === id ? 'text-red-400 border-b-2 border-red-500 bg-red-500/5' : 'text-gray-500'}`}>{label}</button>
              ))}
            </div>
            <div className="max-h-[70vh] overflow-y-auto divide-y divide-white/5">
              {!monitor && <Spinner />}
              {monitor && sideTab === 'logins' && (monitor.logins.length === 0
                ? <p className="text-gray-500 text-sm p-5 text-center">No logins recorded yet.</p>
                : monitor.logins.map((l) => (
                  <div key={l._id} className="p-3.5">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-bold truncate">{l.username}</p>
                      <span className="text-[10px] text-gray-500 shrink-0">{ago(l.at)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span>{flag(l.country)}</span>
                      <button onClick={() => copyIp(l.ip)} className="font-mono text-gray-300 hover:text-white truncate">{l.ip}</button>
                      <a href={`https://ipinfo.io/${encodeURIComponent(l.ip)}`} target="_blank" rel="noreferrer" className="text-gray-500 hover:text-red-400"><ExternalLink size={12} /></a>
                    </div>
                    <p className="text-[11px] text-gray-500 mt-1 flex items-center gap-1.5 flex-wrap">
                      {(l.city || l.region) && <span>{[l.city, l.region].filter(Boolean).join(', ')}</span>}
                      <span className="flex items-center gap-1"><Smartphone size={10} /> {l.device}</span>
                      {l.method === 'admin-pin' && <span className="text-red-400 font-bold">ADMIN PIN</span>}
                    </p>
                  </div>
                )))}
              {monitor && sideTab === 'online' && (monitor.online.length === 0
                ? <p className="text-gray-500 text-sm p-5 text-center">Nobody online right now.</p>
                : monitor.online.map((o) => (
                  <div key={o._id} className="p-3.5 flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-green-500 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold truncate">{o.username}</p>
                      <p className="text-[11px] text-gray-500 truncate">{flag(o.lastCountry)} {o.lastIp} · {o.lastDevice || ''}</p>
                    </div>
                    <span className="text-[10px] text-gray-500">{ago(o.lastSeen)}</span>
                  </div>
                )))}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function Spinner() {
  return <div className="flex justify-center py-16"><Loader2 className="animate-spin text-red-500" size={32} /></div>;
}
