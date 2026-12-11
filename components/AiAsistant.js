import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { X, Send, ImagePlus, Trash2, Copy, Check, Sparkles, Loader2 } from 'lucide-react';
import { useToast } from './Toast';

const STORE = 'shaggy_ai_chat';
const SUGGESTIONS = [
  'API key එක ගන්නේ කොහොමද?',
  'WhatsApp bot ekata movie search command ekak hadanna code denna',
  'Free requests 1000 ගන්නේ කොහොමද?',
  'Build a simple website that searches anime with this API',
];

// Photo එක 1280px වලට කුඩා කරලා JPEG කරනවා (upload ඉක්මන්)
async function compressImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const scale = Math.min(1, 1280 / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * scale);
    c.height = Math.round(img.height * scale);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.8);
  } finally {
    URL.revokeObjectURL(url);
  }
}

// ── සරල markdown renderer (bold, code, links, lists, headings) ──
function Inline({ text }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\)|https?:\/\/[^\s)]+)/g);
  return parts.map((p, i) => {
    if (!p) return null;
    if (p.startsWith('**') && p.endsWith('**')) return <strong key={i} className="text-white">{p.slice(2, -2)}</strong>;
    if (p.startsWith('`') && p.endsWith('`')) return <code key={i} className="bg-black/50 text-red-300 px-1.5 py-0.5 rounded text-[12px] font-mono break-all">{p.slice(1, -1)}</code>;
    const md = p.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (md) return <a key={i} href={md[2]} target="_blank" rel="noreferrer" className="text-red-400 underline break-all">{md[1]}</a>;
    if (/^https?:\/\//.test(p)) return <a key={i} href={p} target="_blank" rel="noreferrer" className="text-red-400 underline break-all">{p}</a>;
    return <span key={i}>{p}</span>;
  });
}

function CodeBlock({ lang, code }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="my-2 rounded-xl border border-white/10 bg-black/60 overflow-hidden">
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-white/5 text-[11px] text-gray-500">
        <span className="font-mono">{lang || 'code'}</span>
        <button onClick={() => { navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className="flex items-center gap-1 hover:text-white">
          {copied ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
        </button>
      </div>
      <pre className="p-3 overflow-x-auto text-[12px] leading-relaxed text-gray-200 font-mono"><code>{code}</code></pre>
    </div>
  );
}

function Markdown({ text }) {
  const blocks = text.split(/```/);
  return blocks.map((block, bi) => {
    if (bi % 2 === 1) {
      const nl = block.indexOf('\n');
      return <CodeBlock key={bi} lang={nl > -1 ? block.slice(0, nl).trim() : ''} code={(nl > -1 ? block.slice(nl + 1) : block).replace(/\n$/, '')} />;
    }
    return block.split('\n').map((line, li) => {
      const key = `${bi}-${li}`;
      if (!line.trim()) return <div key={key} className="h-2" />;
      const h = line.match(/^#{1,4}\s+(.*)/);
      if (h) return <p key={key} className="font-bold text-white mt-2 mb-1"><Inline text={h[1]} /></p>;
      const li1 = line.match(/^\s*[-*•]\s+(.*)/);
      if (li1) return <p key={key} className="flex gap-2 pl-1"><span className="text-red-400">•</span><span className="flex-1"><Inline text={li1[1]} /></span></p>;
      const ol = line.match(/^\s*(\d+)[.)]\s+(.*)/);
      if (ol) return <p key={key} className="flex gap-2 pl-1"><span className="text-red-400 font-bold">{ol[1]}.</span><span className="flex-1"><Inline text={ol[2]} /></span></p>;
      return <p key={key}><Inline text={line} /></p>;
    });
  });
}

export default function AiAssistant() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [images, setImages] = useState([]);
  const [busy, setBusy] = useState(false);
  const listRef = useRef(null);
  const fileRef = useRef(null);
  const inputRef = useRef(null);

  // Chat history එක phone එකේ save කරනවා (photos නැතුව)
  useEffect(() => {
    try { setMessages(JSON.parse(localStorage.getItem(STORE) || '[]')); } catch (e) {}
  }, []);
  useEffect(() => {
    try { localStorage.setItem(STORE, JSON.stringify(messages.slice(-30).map(({ images: im, ...m }) => ({ ...m, imageCount: m.imageCount || im?.length || 0 })))); } catch (e) {}
  }, [messages]);
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy, open]);

  const addImages = async (files) => {
    const list = Array.from(files || []).filter((f) => f.type.startsWith('image/'));
    if (!list.length) return;
    if (images.length + list.length > 3) toast.warning('You can attach up to 3 photos at a time.');
    const out = [];
    for (const f of list.slice(0, 3 - images.length)) {
      try { out.push(await compressImage(f)); } catch (e) { toast.error('Could not read that photo.'); }
    }
    setImages((prev) => [...prev, ...out].slice(0, 3));
    if (fileRef.current) fileRef.current.value = '';
  };

  const send = async (textArg) => {
    const text = (textArg ?? input).trim();
    if ((!text && !images.length) || busy) return;
    const userMsg = { role: 'user', text, images };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput('');
    setImages([]);
    setBusy(true);
    try {
      const payload = next.slice(-12).map((m) => ({ role: m.role, text: m.text, images: m.images || [] }));
      const r = await axios.post('/api/ai/chat', { messages: payload });
      setMessages((prev) => [...prev, { role: 'assistant', text: r.data.reply }]);
    } catch (e) {
      const err = e.response?.data?.error || 'Something went wrong. Please try again.';
      setMessages((prev) => [...prev, { role: 'assistant', text: `⚠️ ${err}`, error: true }]);
    }
    setBusy(false);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const clearChat = () => { setMessages([]); try { localStorage.removeItem(STORE); } catch (e) {} };

  return (
    <>
      <style>{`
        @keyframes aiSpin { to { transform: rotate(360deg); } }
        @keyframes aiIn { from { opacity: 0; transform: translateY(16px) scale(.97); } to { opacity: 1; transform: none; } }
        @keyframes aiDot { 0%, 80%, 100% { opacity: .25; transform: translateY(0); } 40% { opacity: 1; transform: translateY(-3px); } }
      `}</style>

      {/* Floating AI button - WhatsApp Meta AI ring එක වගේ */}
      {!open && (
        <button onClick={() => setOpen(true)} aria-label="Open Shaggy AI" className="fixed bottom-5 right-5 z-[9500] w-16 h-16 rounded-full p-[3px] shadow-[0_8px_30px_rgba(220,38,38,0.45)] btn-press">
          <span className="absolute inset-0 rounded-full" style={{ background: 'conic-gradient(from 0deg, #ef4444, #f97316, #ec4899, #8b5cf6, #ef4444)', animation: 'aiSpin 4s linear infinite' }} />
          <span className="relative flex w-full h-full items-center justify-center rounded-full bg-[#0b0b0e]">
            <Sparkles size={26} className="text-red-400" />
          </span>
          <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-green-500 border-2 border-[#0b0b0e]" />
        </button>
      )}

      {open && (
        <div className="fixed z-[9600] inset-0 sm:inset-auto sm:bottom-5 sm:right-5 sm:w-[410px] sm:h-[640px] sm:max-h-[calc(100vh-40px)] flex flex-col bg-[#0b0b0e] sm:rounded-3xl border border-white/10 shadow-[0_20px_80px_rgba(0,0,0,0.8)] overflow-hidden" style={{ animation: 'aiIn .25s ease' }}>
          {/* Header */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-white/5 bg-gradient-to-r from-red-950/40 to-transparent" style={{ paddingTop: 'max(12px, env(safe-area-inset-top))' }}>
            <div className="relative w-10 h-10 rounded-full p-[2px] shrink-0">
              <span className="absolute inset-0 rounded-full" style={{ background: 'conic-gradient(from 0deg, #ef4444, #f97316, #ec4899, #8b5cf6, #ef4444)', animation: 'aiSpin 4s linear infinite' }} />
              <span className="relative flex w-full h-full items-center justify-center rounded-full bg-[#0b0b0e]"><Sparkles size={18} className="text-red-400" /></span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-white leading-tight">Shaggy AI</p>
              <p className="text-[11px] text-gray-500 truncate">{busy ? 'Typing…' : 'සිංහල · Singlish · English'}</p>
            </div>
            {messages.length > 0 && <button onClick={clearChat} aria-label="Clear chat" className="p-2 rounded-lg text-gray-500 hover:text-white hover:bg-white/5"><Trash2 size={17} /></button>}
            <button onClick={() => setOpen(false)} aria-label="Close" className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5"><X size={20} /></button>
          </div>

          {/* Messages */}
          <div ref={listRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {messages.length === 0 && (
              <div className="text-center pt-6">
                <div className="mx-auto mb-4 w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center"><Sparkles size={28} className="text-red-400" /></div>
                <p className="text-white font-bold text-lg">ආයුබෝවන්! 👋</p>
                <p className="text-gray-400 text-sm mt-1 mb-6 px-4">Ask me anything about the API, WhatsApp bots or building your website. You can send photos of errors too.</p>
                <div className="space-y-2 text-left">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} onClick={() => send(s)} className="w-full text-sm text-gray-300 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-left btn-press">{s}</button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[88%] text-[14px] leading-relaxed ${m.role === 'user'
                  ? 'bg-gradient-to-br from-red-600 to-red-700 text-white rounded-2xl rounded-br-md px-4 py-2.5'
                  : `${m.error ? 'bg-red-500/10 border-red-500/20' : 'bg-white/[0.04] border-white/10'} border text-gray-300 rounded-2xl rounded-bl-md px-4 py-3`} min-w-0`}>
                  {m.images?.length > 0 && (
                    <div className="flex gap-1.5 mb-2 flex-wrap">
                      {m.images.map((src, j) => <img key={j} src={src} alt="Uploaded" className="w-20 h-20 object-cover rounded-lg border border-white/20" />)}
                    </div>
                  )}
                  {!m.images?.length && m.imageCount > 0 && <p className="text-[11px] opacity-70 mb-1">📷 {m.imageCount} photo{m.imageCount > 1 ? 's' : ''}</p>}
                  {m.role === 'user' ? <p className="whitespace-pre-wrap break-words">{m.text}</p> : <div className="break-words space-y-0.5"><Markdown text={m.text} /></div>}
                </div>
              </div>
            ))}

            {busy && (
              <div className="flex justify-start">
                <div className="bg-white/[0.04] border border-white/10 rounded-2xl rounded-bl-md px-4 py-3.5 flex gap-1.5">
                  {[0, 1, 2].map((d) => <span key={d} className="w-2 h-2 rounded-full bg-red-400" style={{ animation: `aiDot 1.2s ${d * 0.15}s infinite` }} />)}
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="border-t border-white/5 p-3" style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>
            {images.length > 0 && (
              <div className="flex gap-2 mb-2">
                {images.map((src, i) => (
                  <div key={i} className="relative">
                    <img src={src} alt="Attachment" className="w-16 h-16 object-cover rounded-xl border border-white/10" />
                    <button onClick={() => setImages(images.filter((_, j) => j !== i))} aria-label="Remove photo" className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center"><X size={12} /></button>
                  </div>
                ))}
              </div>
            )}
            <div className="flex items-end gap-2">
              <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => addImages(e.target.files)} />
              <button onClick={() => fileRef.current?.click()} disabled={busy || images.length >= 3} aria-label="Attach photo" className="p-3 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white disabled:opacity-40 btn-press shrink-0"><ImagePlus size={19} /></button>
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && window.innerWidth >= 640) { e.preventDefault(); send(); } }}
                onPaste={(e) => { const f = Array.from(e.clipboardData?.files || []); if (f.length) { e.preventDefault(); addImages(f); } }}
                rows={1}
                placeholder="Message Shaggy AI…"
                className="flex-1 resize-none max-h-32 bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-[15px] text-white placeholder-gray-600 focus:border-red-500 outline-none"
                style={{ height: 'auto' }}
                onInput={(e) => { e.target.style.height = 'auto'; e.target.style.height = `${Math.min(e.target.scrollHeight, 128)}px`; }}
              />
              <button onClick={() => send()} disabled={busy || (!input.trim() && !images.length)} aria-label="Send" className="p-3 rounded-xl bg-red-600 hover:bg-red-500 text-white disabled:opacity-40 btn-press shrink-0">
                {busy ? <Loader2 size={19} className="animate-spin" /> : <Send size={19} />}
              </button>
            </div>
            <p className="text-[10px] text-gray-600 text-center mt-2">AI can make mistakes. Check important info.</p>
          </div>
        </div>
      )}
    </>
  );
}
