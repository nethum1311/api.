import { useEffect, useRef } from 'react';

// රතු-කළු 3D crystal globe එකක් - 360° කැරකෙනවා (library නැතුව, canvas එකෙන්)
function buildCrystal() {
  const t = (1 + Math.sqrt(5)) / 2;
  const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
  let verts = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(norm);
  let faces = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  // එක පාරක් subdivide කරලා crystal එකක් වගේ facets 80ක්
  const cache = {};
  const mid = (a, b) => {
    const k = a < b ? `${a}-${b}` : `${b}-${a}`;
    if (cache[k] === undefined) { verts.push(norm(verts[a].map((x, i) => (x + verts[b][i]) / 2))); cache[k] = verts.length - 1; }
    return cache[k];
  };
  faces = faces.flatMap(([a, b, c]) => { const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); return [[a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]]; });
  // Facets තියුණු වෙන්න radius එක ටිකක් වෙනස් කරනවා
  verts = verts.map((v, i) => { const r = 0.93 + ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * 0.12; return v.map((x) => x * r); });
  return { verts, faces };
}

export default function CrystalGlobe({ className = '', speed = 1 }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { verts, faces } = buildCrystal();
    const light = (() => { const v = [-0.5, -0.6, 0.9]; const l = Math.hypot(...v); return v.map((x) => x / l); })();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf, w = 0, h = 0, angle = 0, last = performance.now(), running = true;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const draw = (now) => {
      const dt = Math.min(64, now - last); last = now;
      if (!reduced) angle += dt * 0.00035 * speed;
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.34;

      // පිටත glow එක
      const g = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.7);
      g.addColorStop(0, 'rgba(220,38,38,0.28)'); g.addColorStop(0.5, 'rgba(127,29,29,0.12)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);

      const ca = Math.cos(angle), sa = Math.sin(angle), tilt = 0.42, ct = Math.cos(tilt), st = Math.sin(tilt);
      const P = verts.map(([x, y, z]) => {
        const x1 = x * ca + z * sa, z1 = -x * sa + z * ca;   // Y axis වටේ කැරකෙනවා
        const y2 = y * ct - z1 * st, z2 = y * st + z1 * ct;  // ටිකක් ඇල කරනවා
        const p = 3.2 / (3.2 - z2);
        return { x: x1, y: y2, z: z2, sx: cx + x1 * R * p, sy: cy + y2 * R * p };
      });

      const list = faces.map((f) => {
        const [a, b, c] = f.map((i) => P[i]);
        const u = [b.x - a.x, b.y - a.y, b.z - a.z], v = [c.x - a.x, c.y - a.y, c.z - a.z];
        let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const nl = Math.hypot(...n) || 1; n = n.map((x) => x / nl);
        const cz = (a.z + b.z + c.z) / 3;
        if (n[0] * (a.x + b.x + c.x) + n[1] * (a.y + b.y + c.y) + n[2] * (a.z + b.z + c.z) < 0) n = n.map((x) => -x);
        return { a, b, c, n, cz };
      }).sort((p, q) => p.cz - q.cz);

      for (const { a, b, c, n, cz } of list) {
        ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.lineTo(c.sx, c.sy); ctx.closePath();
        if (n[2] < 0) {
          ctx.fillStyle = 'rgba(127,29,29,0.10)'; ctx.fill();
          ctx.strokeStyle = 'rgba(248,113,113,0.10)'; ctx.lineWidth = 0.8; ctx.stroke();
          continue;
        }
        const i = Math.max(0, n[0] * light[0] + n[1] * light[1] + n[2] * light[2]);
        const spec = Math.pow(i, 14);
        const r = Math.round(30 + 200 * i + 25 * spec), gg = Math.round(4 + 30 * i * i + 200 * spec), bb = Math.round(8 + 30 * i * i + 200 * spec);
        ctx.fillStyle = `rgba(${r},${gg},${bb},${0.42 + 0.4 * i + 0.1 * cz})`; ctx.fill();
        ctx.strokeStyle = `rgba(255,${120 + 80 * spec | 0},${120 + 80 * spec | 0},${0.25 + 0.35 * i})`; ctx.lineWidth = 1; ctx.stroke();
      }

      // වටේ orbit ring එක + කැරකෙන dots
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.35);
      ctx.beginPath(); ctx.ellipse(0, 0, R * 1.45, R * 0.42, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(239,68,68,0.28)'; ctx.setLineDash([4, 8]); ctx.lineWidth = 1; ctx.stroke(); ctx.setLineDash([]);
      for (let k = 0; k < 3; k++) {
        const th = angle * 2.2 + (k * Math.PI * 2) / 3;
        const x = Math.cos(th) * R * 1.45, y = Math.sin(th) * R * 0.42;
        ctx.beginPath(); ctx.arc(x, y, Math.sin(th) > 0 ? 3 : 2, 0, Math.PI * 2);
        ctx.fillStyle = Math.sin(th) > 0 ? 'rgba(254,202,202,0.95)' : 'rgba(239,68,68,0.5)';
        ctx.shadowColor = '#ef4444'; ctx.shadowBlur = 12; ctx.fill(); ctx.shadowBlur = 0;
      }
      ctx.restore();

      if (running) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    // Tab එක පේන්නේ නැති වෙලාවට නවත්තනවා (battery)
    const onVis = () => {
      if (document.hidden) { running = false; cancelAnimationFrame(raf); }
      else if (!running) { running = true; last = performance.now(); raf = requestAnimationFrame(draw); }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => { running = false; cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener('visibilitychange', onVis); };
  }, [speed]);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
