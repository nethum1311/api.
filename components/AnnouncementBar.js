import { useEffect, useState } from 'react';
import useSWR from 'swr';
import axios from 'axios';
import { X, Megaphone, Wrench } from 'lucide-react';

const STYLES = {
  info: 'border-blue-500/30 bg-blue-500/10 text-blue-200',
  success: 'border-green-500/30 bg-green-500/10 text-green-200',
  warning: 'border-yellow-500/30 bg-yellow-500/10 text-yellow-200',
  danger: 'border-red-500/40 bg-red-500/15 text-red-200',
};

// Admin දාන announcement එක හැම page එකකම පහළින් පෙන්නනවා
export default function AnnouncementBar() {
  const { data } = useSWR('/api/settings', (u) => axios.get(u).then((r) => r.data), { refreshInterval: 60000 });
  const [hidden, setHidden] = useState('');

  useEffect(() => { setHidden(sessionStorage.getItem('shaggy_ann_hidden') || ''); }, []);

  if (!data) return null;
  const text = data.maintenance ? 'The API is under maintenance right now. Requests will fail until it is back.' : data.announcement;
  if (!text) return null;
  const key = data.maintenance ? 'maint' : `${data.updatedAt}:${text}`;
  if (hidden === key) return null;

  const style = data.maintenance ? STYLES.danger : STYLES[data.announcementType] || STYLES.info;
  const Icon = data.maintenance ? Wrench : Megaphone;

  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[9000] w-[94%] max-w-xl">
      <div className={`flex items-start gap-3 rounded-2xl border backdrop-blur-xl p-4 shadow-2xl ${style}`}>
        <Icon size={18} className="shrink-0 mt-0.5" />
        <p className="text-sm flex-1 leading-relaxed whitespace-pre-line">{text}</p>
        <button aria-label="Dismiss" onClick={() => { sessionStorage.setItem('shaggy_ann_hidden', key); setHidden(key); }} className="opacity-70 hover:opacity-100"><X size={16} /></button>
      </div>
    </div>
  );
}
