import { createContext, useContext, useState, useCallback, useMemo, useRef } from 'react';
import { CheckCircle2, XCircle, Info, AlertTriangle, X } from 'lucide-react';

// අලුත් notification system එක - browser alert/confirm/prompt වෙනුවට
const ToastContext = createContext(null);

const TYPES = {
  success: { Icon: CheckCircle2, color: 'text-green-400', bg: 'bg-green-500/10', bar: 'bg-green-500', title: 'Success' },
  error:   { Icon: XCircle,      color: 'text-red-400',   bg: 'bg-red-500/10',   bar: 'bg-red-500',   title: 'Error' },
  warning: { Icon: AlertTriangle,color: 'text-yellow-400',bg: 'bg-yellow-500/10',bar: 'bg-yellow-500',title: 'Heads up' },
  info:    { Icon: Info,         color: 'text-blue-400',  bg: 'bg-blue-500/10',  bar: 'bg-blue-500',  title: 'Info' },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [dialog, setDialog] = useState(null);
  const [inputVal, setInputVal] = useState('');
  const idRef = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((list) => list.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 250);
  }, []);

  const push = useCallback((type, message, title, duration = 3500) => {
    const id = ++idRef.current;
    setToasts((list) => [...list.slice(-2), { id, type, message, title, duration }]);
    setTimeout(() => dismiss(id), duration);
  }, [dismiss]);

  const toast = useMemo(() => ({
    success: (m, t) => push('success', m, t),
    error: (m, t) => push('error', m, t, 5000),
    warning: (m, t) => push('warning', m, t, 4500),
    info: (m, t) => push('info', m, t),
  }), [push]);

  const confirm = useCallback((opts) => new Promise((resolve) => {
    setDialog({ kind: 'confirm', ...opts, resolve });
  }), []);

  const prompt = useCallback((opts) => new Promise((resolve) => {
    setInputVal(opts.defaultValue || '');
    setDialog({ kind: 'prompt', ...opts, resolve });
  }), []);

  const closeDialog = (value) => {
    if (dialog) dialog.resolve(value);
    setDialog(null);
  };

  const value = useMemo(() => ({ toast, confirm, prompt }), [toast, confirm, prompt]);

  return (
    <ToastContext.Provider value={value}>
      {children}

      <style>{`
        @keyframes toastIn { from { opacity: 0; transform: translateY(-16px) scale(.96); } to { opacity: 1; transform: none; } }
        @keyframes toastOut { to { opacity: 0; transform: translateY(-10px) scale(.96); } }
        @keyframes toastBar { from { width: 100%; } to { width: 0%; } }
        @keyframes dialogIn { from { opacity: 0; transform: scale(.94); } to { opacity: 1; transform: none; } }
      `}</style>

      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[10000] w-[92%] max-w-sm space-y-3 pointer-events-none">
        {toasts.map((t) => {
          const s = TYPES[t.type] || TYPES.info;
          return (
            <div
              key={t.id}
              style={{ animation: `${t.leaving ? 'toastOut .25s ease forwards' : 'toastIn .3s ease'}` }}
              className="pointer-events-auto relative overflow-hidden rounded-2xl border border-white/10 bg-[#0d0d10]/95 backdrop-blur-xl shadow-[0_10px_40px_rgba(0,0,0,0.6)]"
            >
              <div className="flex items-start gap-3 p-4 pr-10">
                <div className={`${s.bg} p-2 rounded-xl shrink-0`}><s.Icon size={20} className={s.color} /></div>
                <div className="min-w-0">
                  <p className="text-white font-bold text-sm">{t.title || s.title}</p>
                  <p className="text-gray-400 text-xs mt-0.5 leading-relaxed break-words">{t.message}</p>
                </div>
              </div>
              <button onClick={() => dismiss(t.id)} className="absolute top-3 right-3 text-gray-500 hover:text-white"><X size={16} /></button>
              <div className={`absolute bottom-0 left-0 h-0.5 ${s.bar}`} style={{ animation: `toastBar ${t.duration}ms linear forwards` }} />
            </div>
          );
        })}
      </div>

      {dialog && (
        <div className="fixed inset-0 z-[10001] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => closeDialog(dialog.kind === 'prompt' ? null : false)}>
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ animation: 'dialogIn .2s ease' }}
            className="w-full max-w-sm rounded-3xl border border-white/10 bg-[#0d0d10] p-6 shadow-[0_0_60px_rgba(220,38,38,0.15)]"
          >
            <h3 className="text-lg font-bold text-white">{dialog.title || 'Are you sure?'}</h3>
            {dialog.message && <p className="text-sm text-gray-400 mt-2 whitespace-pre-line">{dialog.message}</p>}
            {dialog.kind === 'prompt' && (
              <input
                autoFocus
                type={dialog.inputType || 'text'}
                value={inputVal}
                placeholder={dialog.placeholder || ''}
                onChange={(e) => setInputVal(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && closeDialog(inputVal)}
                className="mt-4 w-full bg-black/60 border border-gray-700 rounded-xl py-3 px-4 text-white focus:border-red-500 outline-none"
              />
            )}
            <div className="flex gap-3 mt-6">
              <button onClick={() => closeDialog(dialog.kind === 'prompt' ? null : false)} className="flex-1 py-3 rounded-xl bg-white/5 border border-white/10 text-gray-300 font-bold text-sm btn-press">
                {dialog.cancelText || 'Cancel'}
              </button>
              <button
                onClick={() => closeDialog(dialog.kind === 'prompt' ? inputVal : true)}
                className={`flex-1 py-3 rounded-xl font-bold text-sm text-white btn-press ${dialog.danger ? 'bg-red-600 hover:bg-red-500' : 'bg-gradient-to-r from-red-700 to-red-500'}`}
              >
                {dialog.confirmText || 'OK'}
              </button>
            </div>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
