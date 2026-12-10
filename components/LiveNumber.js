import { useEffect, useRef, useState } from 'react';

// අංකය වෙනස් වෙද්දී smooth විදියට count up වෙනවා
export default function LiveNumber({ value, duration = 800 }) {
  const [shown, setShown] = useState(value || 0);
  const [pulse, setPulse] = useState(false);
  const from = useRef(value || 0);

  useEffect(() => {
    if (typeof value !== 'number') return;
    const start = from.current;
    if (start === value) return;
    setPulse(true);
    const t0 = performance.now();
    let raf;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setShown(Math.round(start + (value - start) * eased));
      if (p < 1) raf = requestAnimationFrame(step);
      else { from.current = value; setTimeout(() => setPulse(false), 300); }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);

  if (typeof value !== 'number') return <span>…</span>;
  return <span className={`transition-colors duration-300 ${pulse ? 'text-red-400' : ''}`}>{shown.toLocaleString()}</span>;
}
