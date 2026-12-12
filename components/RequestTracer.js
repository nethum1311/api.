import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { ArrowLeft, Search, Loader2, RefreshCw, Zap, AlertTriangle, Users, Activity, ChevronRight, Globe } from 'lucide-react';

// Admin: දවසට user කෙනෙක් යවපු requests ඔක්කොම trace කරන්න
const lkToday = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
const time = (d) => new Date(d).toLocaleTimeString('en-GB', { timeZone: 'Asia/Colombo', hour: '2-digit', minute: '2-digit', second: '2-digit' });
const flag = (cc) => (cc && cc.length === 2 ? String.fromCodePoint(...[...cc.toUpperCase()].map((c) => 127397 + c.charCodeAt(0))) : '🌐');

function HourBars({ hours, height = 56 }) {
  const max = Math.max(1, ...hours);
  return (
    <div>
      <div className="flex items-end gap-[3px]" style={{ height }}>
        {hours.map((c, h) => (
          <div key={h} className="flex-1 rounded-t bg-gradient-to-t from-red-800 to-red-500" style={{ height: `${(c / max) * 100}%`, minHeight: c ? 3 : 1, opacity: c ? 1 : 0.15 }} title={`${h}:00 · ${c} requests`} />
        ))}
      </div>
      <div className="flex justify-between text-[9px] text-gray-600 mt-1 font-mono"><span>00</span><span>06</span><span>12</span><span>18</span><span>23</span></div>
    </div>
  );
}

export default function RequestTracer() {
  const [date, setDate] = useState(lkToday());
  const [q, setQ] = useState('');
  const [data, setData] = useState(null);
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all');

  const load = useCallback(async () => {
    setLoading(true);
    try { const r = await axios.get('/api/admin/requests', { params: { date, q: q || undefined } }); setData(r.data); } catch (e) {}
    setLoading(false);
  }, [date, q]);

  const loadUser = useCallback(async (userId) => {
    setLoading(true);
    try { const r = await axios.get('/api/admin/requests', { params: { date, user: userId } }); setDetail(r.data); } catch (e) {}
    setLoading(false);
  }, [date]);

  useEffect(() => { if (!selected) { const t = setTimeout(load, 300); return () => clearTimeout(t); } }, [load, selected]);
  useEffect(() => { if (selected) loadUser(selected); }, [selected, loadUser]);

  const header = (
    <div className="flex flex-wrap items-center gap-2 mb-4">
      {selected && <button onClick={() => { setSelected(null); setDetail(null); }} className="p-2.5 rounded-xl bg-white/5 border border-white/10 btn-press"><ArrowLeft size={16} /></button>}
      <input type="date" value={date} max={lkToday()} onChange={(e) => setDate(e.target.value)} className="bg-black/50 border border-gray-800 rounded-xl px-3 py-2 text-sm text-white focus:border-red-500 outline-none [color-scheme:dark]" />
      {!selected && (
        <div className="relative flex-1 min-w-[160px]">
          <Search className="absolute left-3 top-2.5 text-gray-500" size={16} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search username…" className="w-full bg-black/50 border border-gray-800 rounded-xl py-2 pl-9 pr-3 text-sm focus:border-red-500 outline-none" />
        </div>
      )}
      <button onClick={() => (selected ? loadUser(selected) : load())} className="p-2.5 rounded-xl bg-white/5 border border-white/10 btn-press"><RefreshCw size={16} className={loading ? 'animate-spin' : ''} /></button>
    </div>
  );

  // ── User detail view ──
  if (selected) {
    const items = (detail?.items || []).filter((i) => filter === 'all' || (filter === 'errors' ? !i.ok : i.cache));
    return (
      <div>
        {header}
        {!detail ? <div className="flex justify-center py-16"><Loader2 className="animate-spin text-red-500" size={30} /></div> : (
          <>
            <div className="glass-panel p-5 rounded-2xl border border-white/5 mb-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-red-600 to-red-900 flex items-center justify-center font-bold">{detail.user?.username?.[0]?.toUpperCase() || '?'}</div>
                <div className="min-w-0">
                  <p className="font-bold truncate">{detail.user?.username || 'Deleted user'} {detail.user?.banned && <span className="text-[10px] text-red-400">BANNED</span>}</p>
                  <p className="text-xs text-gray-500 truncate">{detail.user?.email} · {flag(detail.user?.lastCountry)} {detail.user?.lastIp}</p>
                </div>
                <div className="ml-auto text-right">
                  <p className="text-2xl font-black">{detail.total}</p>
                  <p className="text-[11px] text-gray-500">requests</p>
                </div>
              </div>
              <HourBars hours={detail.hours} />
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              {detail.byEndpoint.map((e) => (
                <span key={e._id} className="text-xs font-mono bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5">{e._id} <b className="text-red-400">{e.count}</b>{e.errors > 0 && <span className="text-orange-400"> · {e.errors} err</span>}</span>
              ))}
            </div>

            <div className="flex gap-2 mb-3">
              {[['all', 'All'], ['errors', 'Errors'], ['cache', 'Cache hits']].map(([id, label]) => (
                <button key={id} onClick={() => setFilter(id)} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${filter === id ? 'bg-red-600 text-white' : 'bg-white/5 text-gray-400'}`}>{label}</button>
              ))}
            </div>

            <div className="glass-panel rounded-2xl border border-white/5 divide-y divide-white/5 overflow-hidden">
              {items.length === 0 && <p className="text-sm text-gray-500 p-5 text-center">No requests.</p>}
              {items.map((i) => (
                <div key={i._id} className="p-3.5">
                  <div className="flex items-center gap-2 text-sm">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${i.ok ? 'bg-green-500' : 'bg-red-500'}`} />
                    <span className="font-mono font-bold truncate">{i.endpoint}</span>
                    {i.cache && <span className="text-[10px] text-sky-400 bg-sky-500/10 px-1.5 py-0.5 rounded">CACHE</span>}
                    <span className="ml-auto text-[11px] text-gray-500 font-mono shrink-0">{time(i.at)}</span>
                  </div>
                  {i.query && <p className="text-[11px] text-gray-400 font-mono mt-1 break-all">?{i.query}</p>}
                  <p className="text-[10px] text-gray-600 mt-1">{i.status} · {i.ms} ms · {flag(i.country)} {i.ip} · {i.device}</p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    );
  }

  // ── දවසේ සාරාංශය ──
  const maxCount = Math.max(1, ...(data?.users || []).map((u) => u.count));
  return (
    <div>
      {header}
      {!data ? <div className="flex justify-center py-16"><Loader2 className="animate-spin text-red-500" size={30} /></div> : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            {[
              [Activity, 'Requests', data.totals.requests, 'text-white'],
              [Users, 'Active users', data.totals.users, 'text-sky-400'],
              [AlertTriangle, 'Errors', data.totals.errors, data.totals.errors ? 'text-orange-400' : 'text-green-400'],
              [Zap, 'Cache hits', data.totals.cached, 'text-violet-400'],
            ].map(([Icon, label, val, color]) => (
              <div key={label} className="glass-panel p-4 rounded-2xl border border-white/5">
                <p className="text-xs text-gray-500 flex items-center gap-1.5"><Icon size={13} /> {label}</p>
                <p className={`text-2xl font-black ${color}`}>{val.toLocaleString()}</p>
              </div>
            ))}
          </div>

          <div className="glass-panel p-5 rounded-2xl border border-white/5 mb-4">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Requests by hour (Sri Lanka time)</p>
            <HourBars hours={data.hours} height={70} />
            {data.topEndpoints.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-4">
                {data.topEndpoints.map((e) => <span key={e._id} className="text-[11px] font-mono bg-white/5 rounded-lg px-2 py-1">{e._id} <b className="text-red-400">{e.count}</b></span>)}
              </div>
            )}
          </div>

          <div className="glass-panel rounded-2xl border border-white/5 divide-y divide-white/5 overflow-hidden">
            {data.users.length === 0 && <p className="text-sm text-gray-500 p-6 text-center">No requests on this day.</p>}
            {data.users.map((u, idx) => (
              <button key={String(u.userId)} onClick={() => setSelected(String(u.userId))} className="w-full text-left p-4 hover:bg-white/[0.03] flex items-center gap-3">
                <span className="w-6 text-xs text-gray-600 font-mono shrink-0">#{idx + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold truncate">{u.username || 'Unknown'}</p>
                    <p className="font-black text-red-400 shrink-0">{u.count.toLocaleString()}</p>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/5 mt-1.5 overflow-hidden"><div className="h-full bg-gradient-to-r from-red-700 to-red-400" style={{ width: `${(u.count / maxCount) * 100}%` }} /></div>
                  <p className="text-[11px] text-gray-500 mt-1.5 truncate">
                    Top: <span className="font-mono text-gray-400">{u.topEndpoint}</span> · {u.endpoints} endpoints · {u.avgMs} ms avg
                    {u.errors > 0 && <span className="text-orange-400"> · {u.errors} errors</span>}
                    {u.ips > 1 && <span className="text-yellow-400"> · <Globe size={10} className="inline" /> {u.ips} IPs</span>}
                    {' '}· last {time(u.last)}
                  </p>
                </div>
                <ChevronRight size={16} className="text-gray-600 shrink-0" />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
