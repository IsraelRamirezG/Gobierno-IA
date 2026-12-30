/* Mapa de nodos "Cerebro de la organización" en canvas: zoom, arrastre, foco por área y selección. */
(function () {
  const TAU = Math.PI * 2, ANG = { D: -90, V: -30, M: 30, O: 90, F: 150, H: 210 }, ORDEN = ['D', 'V', 'M', 'O', 'F', 'H'];
  const paths = {}; const P2 = n => paths[n] || (paths[n] = new Path2D(ICO[n]));
  const sinMov = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pol = (g, r) => [Math.cos(g * Math.PI / 180) * r, Math.sin(g * Math.PI / 180) * r];
  const TINTE = ['#d9533b', '#2f7d4f', '#3568c9', '#8a4fb0', '#c98a16', '#16809a'];

  function construir(B, puede) {
    const N = [], E = [], ix = {};
    const add = o => { if (!ix[o.id]) { ix[o.id] = o; N.push(o); } return ix[o.id]; };
    const lin = (a, b, ar) => { if (ix[a] && ix[b]) E.push([ix[a], ix[b], ar, ix[a].a && ix[a].a !== ix[b].a]); };
    add({ id: 'centro', t: 'centro', x: 0, y: 0, r: 20, n: 'Toda la organización' });
    for (const a of ORDEN) {
      const [x, y] = pol(ANG[a], 150); add({ id: 'area-' + a, t: 'area', a, x, y, r: 23, n: B.areas[a].n, lock: !puede(a) }); lin('centro', 'area-' + a, a);
    }
    const arco = (lista, a, span, radios, extra) => {
      const m = Math.ceil(lista.length / radios.length);
      lista.forEach((o, i) => {
        if (lista.length < 6) { const [x, y] = pol(ANG[a] + (lista.length > 1 ? i / (lista.length - 1) - .5 : 0) * 2 * span, radios[i % 2]); return add(Object.assign({ a, x, y }, extra(o), o)); }
        const fila = i % radios.length, col = Math.floor(i / radios.length), des = m > 1 ? (col / (m - 1) - .5) * 2 : 0;
        const g = ANG[a] + des * span + (fila - (radios.length - 1) / 2) * (m > 1 ? span / m * .62 : 0);
        const [x, y] = pol(g, radios[fila]); add(Object.assign({ a, x, y }, extra(o), o));
      });
    };
    for (const a of ORDEN) {
      if (!puede(a)) { // sin nombres, cantidades ni documentos: solo una silueta genérica igual para todas
        for (let i = 0; i < 30; i++) { const [x, y] = pol(ANG[a] + (i % 15 - 7) * 3.500, i < 15 ? 275 : 300); N.push({ id: 'v' + a + i, t: 'velo', a, x, y, r: 3.500 }); }
        for (let i = 0; i < 7; i++) { const [x, y] = pol(ANG[a] + (i - 3) * 7.500, 600 - Math.abs(i - 3) * 14); N.push({ id: 'w' + a + i, t: 'velo', a, x, y, r: 9 }); }
        continue;
      }
      const de = l => l.filter(o => o.a === a), ag = de(B.agentes);
      const pasos = ag.flatMap(g => g.sub.map((s, i) => ({ id: g.id + '-s' + i, n: s.n, sub: 'Paso de ' + g.n, ir: g.id, de: g.id })));
      const pr = de(B.procesos).map(p => ({ id: p.id, n: p.n, sub: 'Proceso', pr: 1 }));
      const am = [], z = pasos.slice(); // intercala procesos entre los pasos para formar el anillo amarillo
      const cada = Math.max(1, Math.floor((pasos.length + pr.length) / pr.length));
      pr.forEach((p, i) => { am.push(p); am.push(...z.splice(0, i === pr.length - 1 ? z.length : cada - 1)); });
      arco(am, a, 25, [262, 284, 306], o => o.pr ? { t: 'proceso', r: 6.500 } : { t: 'paso', r: 4 });
      const fu = new Set(B.fuentes.filter(f => f.a === a).map(f => f.id));
      const gris = B.datos.filter(d => fu.has(d.f)).map(d => ({ id: d.id, n: d.n, sub: 'Dato oficial', f: d.f })).concat(B.reglas.filter(r => r.id[1] !== 'G' && ag.some(g => g.reg.includes(r.id))).map(r => ({ id: r.id, n: r.r, sub: 'Regla ' + r.id })));
      arco(gris, a, 24, [342, 366], () => ({ t: 'gris', r: 3 }));
      arco(de(B.herramientas).map(h => ({ id: h.id, n: h.n, sub: 'Herramienta' })), a, 18, [408, 436], () => ({ t: 'tool', r: 10 }));
      arco(ag.map(g => ({ id: g.id, n: g.n, sub: 'Agente de IA' })), a, 22, [472, 496], () => ({ t: 'agente', r: 11 }));
      arco(de(B.artefactos).map(g => ({ id: g.id, n: g.n, sub: g.tipo })), a, 15, [538, 552], () => ({ t: 'arte', r: 9.500 }));
      const pp = de(B.personas), sitio = [3, 1, 0, 2, 5, 4, 6];
      pp.forEach((p, i) => {
        const k = sitio[i] - 3, [x, y] = pol(ANG[a] + k * 8.300, 626 - k * k * 9 - (Math.abs(k) === 1 ? 14 : 0));
        add({ id: p.id, t: 'persona', a, x, y, r: 17, n: p.n, sub: p.pu });
      });
    }
    for (const n of N) if ((n.t === 'proceso' || n.t === 'paso')) lin('area-' + n.a, n.id, n.a);
    for (const g of B.agentes) if (ix[g.id]) {
      lin(g.pr, g.id, g.a); g.sub.forEach((_, i) => lin(g.id + '-s' + i, g.id, g.a)); lin(g.id, 'ART-' + g.id, g.a);
      g.reg.forEach(r => lin(r, g.id, g.a));
      const nom = g.datos; B.datos.forEach(d => { if (nom.includes(d.n)) lin(d.id, g.id, g.a); });
      g.src.forEach(s => { const f = B.fuentes.find(q => q.id === s.id), h = f && B.herramientas.find(q => q.n === f.sis); if (h) lin(h.id, g.id, g.a); });
    }
    for (const m of B.matriz) lin(m.p, m.r, m.p in ix ? ix[m.p].a : '');
    const vec = {}; for (const [a, b] of E) { (vec[a.id] = vec[a.id] || new Set()).add(b.id); (vec[b.id] = vec[b.id] || new Set()).add(a.id); }
    return { N, E, ix, vec };
  }

  function letrero(c, txt, x, y, o) {
    c.font = `${o.w || 500} ${o.s || 12}px Geist, Inter, system-ui, sans-serif`; const w = c.measureText(txt).width;
    if (o.fondo) { c.fillStyle = o.fondo; c.beginPath(); c.roundRect(x - w / 2 - 8, y - 11, w + 16, 22, o.radio || 7); c.fill(); if (o.borde) { c.strokeStyle = o.borde; c.lineWidth = 1.500; c.stroke(); } }
    else { c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = 4; c.lineJoin = 'round'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText(txt, x, y); }
    c.fillStyle = o.c || '#111'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x, y + .5);
  }

  window.Mapa = function (cv, B, op) {
    const c = cv.getContext('2d'); let G = construir(B, op.puede), W = 0, H = 0, D = 1, v = { x: 0, y: 0, k: .5 }, foco = op.foco || null, sel = null, hov = null, t0 = performance.now(), raf = 0, anim = null, vivo = true;
    const imgs = {}, esta = op.estatico, dur = esta || sinMov() ? 0 : 1100;
    const img = (id, g) => { const k = id + g; if (!imgs[k]) { const i = new Image(); i.onload = pide; i.src = Avatar.uri(id, g); imgs[k] = i; } return imgs[k]; };
    const pide = () => { if (!raf && vivo) raf = requestAnimationFrame(pinta); };
    const base = () => Math.min(W / (W < 620 ? 1290 : 1520), (H - (op.margen || 0)) / 1430);
    function meta(f) {
      if (!f || esta) return { x: 0, y: op.margen ? -op.margen / 2 / base() : 0, k: base() };
      const [x, y] = pol(ANG[f], 395); return { x, y, k: Math.min(W, H) / 640 };
    }
    function ir(m, ya) {
      if (ya || sinMov() || esta) { v = Object.assign({}, m); return pide(); }
      const de = Object.assign({}, v), ini = performance.now(); anim = q => { let u = Math.min(1, (q - ini) / 650); u = 1 - Math.pow(1 - u, 3); v = { x: de.x + (m.x - de.x) * u, y: de.y + (m.y - de.y) * u, k: de.k * Math.pow(m.k / de.k, u) }; if (u >= 1) anim = null; }; pide();
    }
    const X = x => (x - v.x) * v.k + W / 2, Y = y => (y - v.y) * v.k + H / 2;
    function pinta(q) {
      raf = 0; if (!vivo) return; if (anim) anim(q);
      const ap = dur ? Math.min(1, (performance.now() - t0) / dur) : 1, R = ap * 760;
      c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H);
      const ac = sel && G.vec[sel] ? G.vec[sel] : null, luzA = a => !foco || foco === a ? 1 : .07;
      const luz = n => { if (n.t === 'centro') return 1; let l = luzA(n.a); if (sel) l *= n.id === sel || ac && ac.has(n.id) || n.t === 'area' ? 1 : .16; if (dur && ap < 1) l *= Math.max(0, Math.min(1, (R - Math.hypot(n.x, n.y)) / 90)); return l; };
      c.lineWidth = 1; c.strokeStyle = 'rgba(232,178,42,.5)'; c.beginPath(); c.arc(X(0), Y(0), 284 * v.k, 0, TAU); c.stroke();
      c.strokeStyle = 'rgba(150,160,180,.18)'; c.beginPath(); c.arc(X(0), Y(0), 640 * v.k, 0, TAU); c.moveTo(X(0) + 450 * v.k, Y(0)); c.arc(X(0), Y(0), 450 * v.k, 0, TAU); c.stroke();
      const lineas = (f, col, an) => { c.strokeStyle = col; c.lineWidth = an; c.beginPath(); for (const e of G.E) if (f(e)) { c.moveTo(X(e[0].x), Y(e[0].y)); c.lineTo(X(e[1].x), Y(e[1].y)); } c.stroke(); };
      const fin = ap < 1 ? Math.max(0, (ap - .45) / .55) : 1, an = esta ? .4 : Math.max(.55, Math.min(1, v.k * .9));
      lineas(e => e[0].t === 'centro', '#cfd4dd', 1);
      for (const a of ORDEN) if (op.puede(a)) lineas(e => e[2] === a && e[0].t !== 'centro' && !e[3], `rgba(98,110,142,${(esta ? .45 : .46) * luzA(a) * (sel ? .13 : 1) * fin})`, an);
      if (!foco && !sel) lineas(e => e[3], `rgba(104,116,146,${.13 * fin})`, an);
      if (sel) lineas(e => e[0].id === sel || e[1].id === sel, '#1c2540', 1.300);
      for (const n of G.N) {
        const x = X(n.x), y = Y(n.y), r = Math.max(n.r * v.k, n.t === 'persona' ? 4 : n.t === 'paso' ? 1.500 : 1); if (x < -40 || y < -40 || x > W + 40 || y > H + 40) continue;
        const off = op.apagado(n.id); c.globalAlpha = luz(n); if (!c.globalAlpha) continue;
        if (n.t === 'centro') { c.fillStyle = 'rgba(20,24,38,.06)'; c.beginPath(); c.arc(x, y, r * 1.700, 0, TAU); c.fill(); c.fillStyle = '#0b0b0f'; c.beginPath(); c.roundRect(x - r, y - r, r * 2, r * 2, r * .42); c.fill(); if (r > 5) { c.fillStyle = '#fff'; c.font = `700 ${r * .72}px Geist, Inter, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('D-TI', x, y + r * .04); } }
        else if (n.t === 'area') {
          c.fillStyle = '#fff'; c.strokeStyle = n.lock ? '#cdd2dc' : '#1f3f94'; c.lineWidth = Math.max(1, 1.500 * v.k); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); c.fillStyle = n.lock ? '#c4cad5' : '#1f3f94'; c.beginPath(); c.arc(x, y, r * .84, 0, TAU); c.fill();
          if (r > 5) glifo(n.lock ? 'candado' : n.a, x, y, r * .95, '#fff');
        } else if (n.t === 'persona') {
          if (r < 5.500 && !esta) { c.fillStyle = off ? '#c3cad6' : '#6d5a50'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
          const i = img(n.id, off); c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.fillStyle = '#d9dce1'; c.fillRect(x - r, y - r, r * 2, r * 2); if (i.complete && i.naturalWidth) c.drawImage(i, x - r, y - r, r * 2, r * 2); c.restore();
          c.strokeStyle = sel === n.id ? B.areas[n.a].c : '#fff'; c.lineWidth = sel === n.id ? 3 : Math.max(.8, 2 * v.k); c.beginPath(); c.arc(x, y, r + (sel === n.id ? 3 : 0), 0, TAU); c.stroke();
        } else if (n.t === 'agente' || n.t === 'arte') {
          c.fillStyle = off ? '#b9bfcb' : n.t === 'agente' ? '#1f3f94' : '#14264f'; c.beginPath(); c.roundRect(x - r, y - r, r * 2, r * 2, r * .42); c.fill(); if (r > 3.500) glifo(n.t === 'agente' ? 'rayo' : 'doc', x, y, r * 1.250, '#fff');
        } else if (n.t === 'tool') {
          c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = off ? '#b9bfcb' : TINTE[(n.id.charCodeAt(1) + +n.id[2]) % 6];
          if (r > 4.500) { c.strokeStyle = '#dfe3ea'; c.lineWidth = 1; c.stroke(); c.font = `700 ${r * 1.150}px Geist, Inter, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n.n[0], x, y + r * .08); } else { c.beginPath(); c.arc(x, y, r * .6, 0, TAU); c.fill(); }
        } else { c.fillStyle = n.t === 'proceso' ? '#e3ae22' : n.t === 'paso' ? '#edc04d' : n.t === 'velo' ? '#dde1e8' : '#b7bdc9'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); if (n.t === 'proceso' && r > 2.500) { c.strokeStyle = '#fff'; c.lineWidth = 1; c.stroke(); } }
        c.globalAlpha = 1;
      }
      if (!esta) {
        for (const a of ORDEN) {
          const [x, y] = pol(ANG[a], a === 'D' || a === 'O' ? 672 : 690); let sx = X(x), sy = Y(y); const s = Math.max(11.500, Math.min(24, 25 * v.k)), lk = !op.puede(a); c.font = `600 ${s}px Geist, Inter, sans-serif`;
          const t = B.areas[a].n, w = c.measureText(t).width; const izq = a === 'F' || a === 'H', cen = a === 'D' || a === 'O'; sx = cen ? sx - w / 2 : izq ? sx - w : sx;
          if (!foco && v.k < base() * 1.050) sx = Math.max(8, Math.min(W - w - 8, sx));
          if (W < 620 && !cen && !foco) sy += (a === 'V' || a === 'H' ? -1 : 1) * 165 * v.k;
          c.globalAlpha = foco && foco !== a ? .12 : fin; c.fillStyle = lk ? '#a9b0bd' : B.areas[a].c; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(t, sx, sy); c.globalAlpha = 1;
        }
        if (v.k > .82) for (const n of G.N) if (n.t === 'persona' && luz(n) > .5 && n.id !== sel) letrero(c, n.n.split(' ').slice(0, 2).join(' '), X(n.x), Y(n.y) + n.r * v.k + 11, { c: '#3d4452', s: Math.min(14, 11 * v.k) });
        if (sel && G.ix[sel]) { const n = G.ix[sel]; letrero(c, corto(n.t === 'persona' ? n.n.split(' ').slice(0, 2).join(' ') : n.n), X(n.x), Y(n.y) + n.r * v.k + 18, { fondo: '#fff', borde: B.areas[n.a].c, radio: 11, w: 600 }); }
        if (hov && hov.id !== sel) { const t = hov.lock ? hov.n + ' · sin acceso' : corto(hov.n); c.font = '500 12px Geist, Inter, sans-serif'; const w = c.measureText(t).width / 2 + 12; letrero(c, t, Math.max(w, Math.min(W - w, X(hov.x))), Math.max(16, Y(hov.y) - hov.r * v.k - 19), { fondo: '#0b0b0f', c: '#fff' }); }
      }
      if (anim || ap < 1) pide();
    }
    const corto = t => t.length > 58 ? t.slice(0, 56) + '…' : t;
    function glifo(n, x, y, s, col) { c.save(); c.translate(x - s / 2, y - s / 2); c.scale(s / 24, s / 24); c.strokeStyle = col; c.lineWidth = 2.100; c.lineCap = c.lineJoin = 'round'; c.stroke(P2(n)); c.restore(); }
    function mide() {
      const b = cv.getBoundingClientRect(); if (!b.width) return; const prim = !W, k0 = prim ? 1 : v.k / base(); W = b.width; H = b.height; D = Math.min(3, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D;
      if (prim || foco || Math.abs(k0 - 1) < .05) v = meta(foco); pide();
    }
    const cerca = (px, py, tol) => { let m = null, md = 1e9; for (const n of G.N) { if (n.t === 'velo' || foco && n.a !== foco && n.t !== 'area' && n.t !== 'centro') continue; const d = Math.hypot(X(n.x) - px, Y(n.y) - py) - n.r * v.k; if (d < tol && d < md) { md = d; m = n; } } return m; };
    const ro = new ResizeObserver(mide); ro.observe(cv); mide();
    if (!esta) {
      const pts = new Map(); let mov = 0, prev = null;
      const pos = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
      const zoom = (f, px, py) => { anim = null; const k = Math.max(base() * .7, Math.min(5, v.k * f)), wx = (px - W / 2) / v.k + v.x, wy = (py - H / 2) / v.k + v.y; v = { k, x: wx - (px - W / 2) / k, y: wy - (py - H / 2) / k }; pide(); };
      cv.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)), ...pos(e)); }, { passive: false });
      cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch (_) { } pts.set(e.pointerId, pos(e)); mov = 0; prev = null; anim = null; });
      cv.addEventListener('pointermove', e => {
        const p = pos(e);
        if (!pts.has(e.pointerId)) { const h = cerca(p[0], p[1], 5); if (h !== hov) { hov = h; cv.style.cursor = h ? 'pointer' : 'grab'; pide(); } return; }
        const a = pts.get(e.pointerId); pts.set(e.pointerId, p); mov += Math.hypot(p[0] - a[0], p[1] - a[1]);
        if (pts.size === 1) { if (mov > 4) { v.x -= (p[0] - a[0]) / v.k; v.y -= (p[1] - a[1]) / v.k; hov = null; pide(); } }
        else { const [m, n] = [...pts.values()], d = Math.hypot(m[0] - n[0], m[1] - n[1]); if (prev) zoom(d / prev, (m[0] + n[0]) / 2, (m[1] + n[1]) / 2); prev = d; }
      });
      const fin = e => { if (!pts.has(e.pointerId)) return; const p = pts.get(e.pointerId); pts.delete(e.pointerId); prev = null; if (e.type === 'pointerup' && mov < 6 && !pts.size) op.alTocar(cerca(p[0], p[1], e.pointerType === 'touch' ? 14 : 5)); };
      cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin); cv.addEventListener('pointerleave', () => { if (hov) { hov = null; pide(); } });
      this.zoom = f => zoom(f, W / 2, H / 2);
    }
    this.enfoca = f => { foco = f; ir(meta(f)); };
    this.elige = (id, dx) => { sel = id && G.ix[id] ? id : null; const n = sel && G.ix[sel]; if (n && n.t !== 'centro') { const k = Math.max(v.k, base() * 1.900), dy = dx ? 0 : Math.min(110, H * .16) / k; ir({ x: n.x * .82 + (W > 760 ? (dx || 0) / k : 0), y: n.y * .82 + dy, k }); } else pide(); };
    this.repinta = pide; this.cuenta = () => { const r = {}; for (const n of G.N) r[n.t] = (r[n.t] || 0) + 1; return r; };
    this.punto = id => { const n = G.ix[id]; return n && [X(n.x), Y(n.y)]; }; this.vecinos = id => G.vec[id] ? G.vec[id].size : 0; this.nodos = () => G.N.map(n => n.n).filter(Boolean);
    this.cierra = () => { vivo = false; ro.disconnect(); cancelAnimationFrame(raf); };
    if (document.fonts) document.fonts.ready.then(pide);
  };
  Mapa.ORDEN = ORDEN;
})();
