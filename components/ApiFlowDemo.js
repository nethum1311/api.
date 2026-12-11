import { useEffect, useRef, useState } from 'react';
import { Play, Pause, Smartphone, Shield, Database, Check, Zap, KeyRound, Gauge } from 'lucide-react';

// API එක වැඩ කරන විදිය video එකක් වගේ auto play වෙන animation එකක්
const SCENES = [
  { id: 'code', label: 'Your app sends a request', dur: 4500 },
  { id: 'flow', label: 'SHAGGY API checks & fetches', dur: 4000 },
  { id: 'json', label: 'Clean JSON comes back', dur: 4000 },
  { id: 'bot', label: 'Use it in your bot or site', dur: 5000 },
];
const TOTAL = SCENES.reduce((s, x) => s + x.dur, 0);

const CODE = `const res = await fetch(
  "https://free.shaggytech.online/api/proxy/v1/media/search?q=spider",
  { headers: { "x-api-key": "shaggy_••••••••" } }
);
const data = await res.json();
console.log(data.results[0].title);`;

const JSON_OUT = `{
  "status": true,
  "creator": "SHAGGY API",
  "query": "spider",
  "total": 14,
  "results": [
    {
      "title": "Spider-Man: Brand New Day (2026)",
      "type": "movie",
      "year": "2026"
    }
  ]
}`;

const fmt = (ms) => `0:${String(Math.floor(ms / 1000)).padStart(2, '0')}`;
const clamp = (x) => Math.max(0, Math.min(1, x));

function Highlight({ text }) {
  // සරල syntax colors
  return text.split(/("(?:[^"\\]|\\.)*"?)/g).map((p, i) =>
    p.startsWith('"') ? <span key={i} className="text-green-400">{p}</span>
      : <span key={i} className="text-gray-300">{p.split(/(\b(?:const|await|true|false)\b|\d+)/g).map((q, j) =>
          /^(const|await)$/.test(q) ? <span key={j} className="text-red-400">{q}</span>
            : /^(true|false|\d+)$/.test(q) ? <span key={j} className="text-orange-300">{q}</span> : q)}</span>
  );
}

function CodeScene({ p }) {
  const shown = CODE.slice(0, Math.floor(clamp(p / 0.85) * CODE.length));
  return (
    <div className="h-full flex flex-col rounded-xl border border-white/10 bg-black/70 overflow-hidden">
      <div className="flex items-center gap-1.5 px-3 py-2 border-b border-white/5">
        <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" /><span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" /><span className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
        <span className="ml-2 text-[11px] text-gray-500 font-mono">bot.js</span>
      </div>
      <pre className="flex-1 p-3 md:p-4 text-[10.5px] md:text-[13px] leading-relaxed font-mono whitespace-pre-wrap break-all overflow-hidden">
        <Highlight text={shown} /><span className="inline-block w-[7px] h-[14px] bg-red-500 align-middle animate-pulse" />
      </pre>
    </div>
  );
}

function Node({ icon: Icon, label, sub, active, glow }) {
  return (
    <div className="flex flex-col items-center gap-2 w-[30%]">
      <div className={`w-12 h-12 md:w-16 md:h-16 rounded-2xl border flex items-center justify-center transition-all duration-500 ${active ? 'bg-red-600/20 border-red-500 text-red-300 scale-105' : 'bg-white/5 border-white/10 text-gray-500'} ${glow ? 'shadow-[0_0_30px_rgba(239,68,68,0.6)]' : ''}`}>
        <Icon size={22} />
      </div>
      <p className="text-[11px] md:text-sm font-bold text-center leading-tight">{label}</p>
      <p className="text-[9px] md:text-[11px] text-gray-500 text-center leading-tight">{sub}</p>
    </div>
  );
}

function FlowScene({ p }) {
  const leg1 = clamp(p / 0.35), checks = clamp((p - 0.35) / 0.3), leg2 = clamp((p - 0.65) / 0.3);
  const dotX = p < 0.35 ? 15 + leg1 * 35 : p < 0.65 ? 50 : 50 + leg2 * 35;
  const items = [[KeyRound, 'API key valid'], [Gauge, 'Rate limit OK'], [Zap, 'Cache checked']];
  return (
    <div className="h-full flex flex-col justify-center">
      <div className="relative flex items-start justify-between px-1">
        <div className="absolute left-[15%] right-[15%] top-6 md:top-8 h-[2px] bg-gradient-to-r from-red-500/20 via-red-500/40 to-red-500/20" />
        <div className="absolute top-6 md:top-8 -mt-[5px] w-3 h-3 rounded-full bg-red-400 shadow-[0_0_16px_4px_rgba(239,68,68,0.8)] transition-[left] duration-100" style={{ left: `calc(${dotX}% - 6px)` }} />
        <Node icon={Smartphone} label="Your App" sub="bot / website" active={p < 0.35} />
        <Node icon={Shield} label="SHAGGY API" sub="secure gateway" active={p >= 0.3 && p < 0.7} glow={p >= 0.35 && p < 0.65} />
        <Node icon={Database} label="Sources" sub="movies · anime · AI" active={p >= 0.65} glow={p > 0.92} />
      </div>
      <div className="mt-5 md:mt-8 flex flex-wrap justify-center gap-2">
        {items.map(([Icon, text], i) => {
          const on = checks > (i + 0.5) / 3;
          return (
            <span key={text} className={`flex items-center gap-1.5 text-[10px] md:text-xs px-2.5 py-1.5 rounded-lg border transition-all duration-300 ${on ? 'border-green-500/40 bg-green-500/10 text-green-300' : 'border-white/10 bg-white/5 text-gray-600'}`}>
              {on ? <Check size={12} /> : <Icon size={12} />} {text}
            </span>
          );
        })}
      </div>
    </div>
  );
}

function JsonScene({ p }) {
  const shown = JSON_OUT.slice(0, Math.floor(clamp(p / 0.8) * JSON_OUT.length));
  return (
    <div className="h-full flex flex-col rounded-xl border border-green-500/20 bg-black/70 overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 border-b border-white/5 text-[11px] font-mono">
        <span className="text-green-400">● 200 OK</span>
        <span className="text-gray-500">{Math.round(120 + p * 180)} ms · application/json</span>
      </div>
      <pre className="flex-1 p-3 md:p-4 text-[10.5px] md:text-[13px] leading-relaxed font-mono whitespace-pre-wrap overflow-hidden"><Highlight text={shown} /></pre>
    </div>
  );
}

function BotScene({ p }) {
  return (
    <div className="h-full rounded-xl overflow-hidden border border-white/10 flex flex-col" style={{ background: 'linear-gradient(180deg,#0b141a,#0b1014)' }}>
      <div className="flex items-center gap-2.5 px-3 py-2 bg-[#1f2c34]">
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-red-600 to-red-900 flex items-center justify-center text-[11px] font-black">S</div>
        <div><p className="text-xs font-bold leading-tight">Movie Bot</p><p className="text-[10px] text-green-400 leading-tight">{p > 0.2 && p < 0.45 ? 'typing…' : 'online'}</p></div>
      </div>
      <div className="flex-1 p-3 space-y-2 overflow-hidden text-[12px] md:text-[13px]">
        {p > 0.05 && <div className="ml-auto w-fit max-w-[75%] bg-[#005c4b] rounded-lg rounded-tr-sm px-3 py-1.5 animate-[fadeUp_.3s_ease]">.movie spider</div>}
        {p > 0.2 && p < 0.45 && (
          <div className="w-fit bg-[#1f2c34] rounded-lg px-3 py-2.5 flex gap-1">
            {[0, 1, 2].map((d) => <span key={d} className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: `${d * 0.12}s` }} />)}
          </div>
        )}
        {p >= 0.45 && (
          <div className="w-fit max-w-[85%] bg-[#1f2c34] rounded-lg rounded-tl-sm p-2 animate-[fadeUp_.3s_ease]">
            <div className="flex gap-2.5">
              <div className="w-14 h-20 rounded-md bg-gradient-to-br from-red-700 via-red-900 to-black flex items-end p-1 text-[8px] font-black leading-tight">SPIDER-MAN</div>
              <div className="text-[11px] md:text-[12px] leading-snug">
                <p className="font-bold">🎬 Spider-Man: Brand New Day</p>
                <p className="text-gray-400">📅 2026 · 🎞️ Movie</p>
                <p className="text-gray-400">🇱🇰 Sinhala subtitles</p>
                {p > 0.65 && <p className="mt-1 text-green-400 font-bold">📥 Reply 1 to download</p>}
              </div>
            </div>
            {p > 0.8 && <p className="text-[9px] text-gray-500 mt-1.5 text-right">Powered by SHAGGY API</p>}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ApiFlowDemo() {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(false);
  const boxRef = useRef(null);

  // Screen එකේ පේනකොට විතරක් play වෙනවා
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    if (boxRef.current) io.observe(boxRef.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !inView) return;
    let raf, last = performance.now();
    const tick = (now) => {
      setT((x) => (x + (now - last)) % TOTAL);
      last = now;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, inView]);

  let acc = 0, idx = 0;
  for (let i = 0; i < SCENES.length; i++) { if (t < acc + SCENES[i].dur) { idx = i; break; } acc += SCENES[i].dur; }
  const scene = SCENES[idx];
  const p = (t - acc) / scene.dur;
  const starts = SCENES.map((_, i) => SCENES.slice(0, i).reduce((s, x) => s + x.dur, 0));

  return (
    <div ref={boxRef} className="relative rounded-3xl border border-white/10 bg-gradient-to-br from-[#0d0d10] to-[#120607] overflow-hidden shadow-[0_20px_80px_rgba(0,0,0,0.6)]">
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}`}</style>
      <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-red-600/10 blur-3xl pointer-events-none" />

      <div className="flex items-center justify-between px-4 md:px-6 pt-4">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span className="text-[11px] font-mono font-bold tracking-[0.2em] text-gray-400">HOW IT WORKS</span>
        </div>
        <span className="text-[11px] text-gray-500">{idx + 1}/{SCENES.length}</span>
      </div>

      <p key={scene.id} className="px-4 md:px-6 mt-2 text-lg md:text-2xl font-bold animate-[fadeUp_.4s_ease]">{scene.label}</p>

      <div className="relative h-[260px] md:h-[340px] px-4 md:px-6 py-4">
        <div key={scene.id} className="h-full animate-[fadeUp_.35s_ease]">
          {scene.id === 'code' && <CodeScene p={p} />}
          {scene.id === 'flow' && <FlowScene p={p} />}
          {scene.id === 'json' && <JsonScene p={p} />}
          {scene.id === 'bot' && <BotScene p={p} />}
        </div>
      </div>

      {/* Video player controls */}
      <div className="flex items-center gap-3 px-4 md:px-6 pb-4">
        <button onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause' : 'Play'} className="w-9 h-9 shrink-0 rounded-full bg-white text-black flex items-center justify-center btn-press">
          {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" className="ml-0.5" />}
        </button>
        <div className="relative flex-1 h-1.5 rounded-full bg-white/10 cursor-pointer" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setT(((e.clientX - r.left) / r.width) * TOTAL); }}>
          <div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-red-700 to-red-400" style={{ width: `${(t / TOTAL) * 100}%` }} />
          {starts.slice(1).map((s) => <span key={s} className="absolute top-0 bottom-0 w-[2px] bg-black/60" style={{ left: `${(s / TOTAL) * 100}%` }} />)}
        </div>
        <span className="text-[11px] font-mono text-gray-500 shrink-0">{fmt(t)} / {fmt(TOTAL)}</span>
      </div>
      <div className="flex gap-1.5 px-4 md:px-6 pb-5 overflow-x-auto">
        {SCENES.map((s, i) => (
          <button key={s.id} onClick={() => { setT(starts[i]); setPlaying(true); }} className={`shrink-0 text-[10px] md:text-xs px-2.5 py-1 rounded-lg border ${i === idx ? 'border-red-500/50 bg-red-500/10 text-red-300' : 'border-white/10 text-gray-500'}`}>
            {i + 1}. {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}
