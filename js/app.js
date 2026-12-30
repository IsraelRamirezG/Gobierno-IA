/* Cerebro D-TI: prototipo de gobierno de IA. Los permisos se aplican en pantalla; no sustituyen un control de acceso en servidor. */
(function () {
  const $ = (s, r) => (r || document).querySelector(s), app = $('#app');
  const AREAS = { D: { n: 'Dirección', c: '#374151' }, V: { n: 'Ventas', c: '#356da5' }, M: { n: 'Marketing', c: '#825aa6' }, O: { n: 'Operaciones', c: '#2b7d6e' }, F: { n: 'Finanzas', c: '#a05f2c' }, H: { n: 'Capital Humano', c: '#b34c68' } };
  const ORD = Mapa.ORDEN, CLAVE = 'D-TI';
  const USUARIOS = { admin: { id: 'admin', n: 'Admin', d: 'Todas las áreas', areas: ORD, edita: true }, capitalhumano: { id: 'capitalhumano', n: 'Capital Humano', d: 'Solo su equipo', areas: ['H'], edita: false } };
  let B = null, U = null, mapa = null, mini = null, db = null, sample = null, guardado = 'espera';
  const S = { area: null, off: {}, hist: [], tab: {}, more: {}, est: 'todos', tipo: 'todos', ev: 'todos', chat: [], ocupado: false };
  const X = {}; // índice por id

  /* utilidades */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const ico = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICO[n]}"/></svg>`;
  const num = n => Number(n).toLocaleString('es-MX'), plural = (n, a, b) => `${num(n)} ${n === 1 ? a : b}`;
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const dos = n => String(n).padStart(2, '0'), sello = d => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())} ${dos(d.getHours())}:${dos(d.getMinutes())}:${dos(d.getSeconds())}`;
  const ahora = () => sello(new Date()), MES = 'ene feb mar abr may jun jul ago sep oct nov dic'.split(' ');
  function dia(t) { const f = t.slice(0, 10), h = new Date(), a = new Date(Date.now() - 864e5); if (f === sello(h).slice(0, 10)) return 'Hoy'; if (f === sello(a).slice(0, 10)) return 'Ayer'; return `${+f.slice(8)} ${MES[+f.slice(5, 7) - 1]} ${f.slice(0, 4)}`; }
  const cuando = t => dia(t) + (t.length > 10 ? ' · ' + t.slice(11, 16) : '');

  /* permisos: todo lo que se pinta pasa por aquí */
  const can = a => !!U && U.areas.includes(a);
  const areaDe = id => X[id] ? X[id].a : null;
  const ver = l => l.filter(o => can(o.a)), enfoque = l => ver(l).filter(o => !S.area || o.a === S.area);
  const off = id => !!(S.off[id] && S.off[id].off), kg = (p, r) => p + '__' + r;
  const nomP = id => can(areaDe(id)) ? X[id].n : 'Persona de ' + AREAS[areaDe(id)].n;
  const nomR = id => can(areaDe(id)) ? X[id].n : 'Recurso de ' + AREAS[areaDe(id)].n;
  const enlP = id => can(areaDe(id)) ? `<a href="#persona-${id}">${esc(X[id].n)}</a>` : esc(nomP(id));
  const ruta = id => id.startsWith('ART-') ? '#artefacto-' + id : id[0] === 'A' ? '#agente-' + id : id[0] === 'P' ? '#proceso-' + id : id[0] === 'T' ? '#herramienta-' + id : '#persona-' + id;
  const enlR = id => can(areaDe(id)) ? `<a href="${ruta(id)}">${esc(X[id].n)}</a>` : esc(nomR(id));
  const av = (id, s) => can(areaDe(id)) ? `<img class="av" width="${s}" height="${s}" src="${Avatar.uri(id, off(id))}" alt="">` : `<span class="av tapa" style="width:${s}px;height:${s}px">${ico('candado')}</span>`;
  const pers = (id, s) => `<span class="pers">${av(id, s || 28)}<span>${enlP(id)}</span></span>`;
  const pillA = a => `<span class="pill" style="--c:${AREAS[a].c}">${esc(AREAS[a].n)}</span>`;
  const estado = (id, si, no) => `<span class="pill ${off(id) ? 'no' : 'ok'}">${off(id) ? no : si}</span>`;
  const estA = id => estado(id, 'Activo', 'Pausado'), estR = id => estado(id, 'Publicado', 'Retirado');
  const caja = id => id.startsWith('ART-') ? `<span class="rayo arte ${off(id) ? 'off' : ''}">${ico('doc')}</span>` : `<span class="rayo ${off(id) ? 'off' : ''}">${ico('rayo')}</span>`;
  const sel1 = t => `<span class="sello" style="--c:${AREAS[t.a].c}">${esc(t.n[0])}</span>`;
  const chipR = id => { const r = X[id], v = can(r.a), g = id.startsWith('ART-') || id[0] === 'A' ? caja(id) : id[0] === 'T' ? sel1(r) : '<span class="cuad"></span>'; return v ? `<a class="chip" href="${ruta(id)}">${g}${esc(r.n)}</a>` : `<span class="chip">${ico('candado')}${esc(nomR(id))}</span>`; };
  const interr = (id, txt, si, no, corto) => `<button class="interr ${corto ? 'corto' : ''}" role="switch" aria-checked="${!off(id)}" data-act="cambia" data-id="${id}" id="sw-${id}" ${U.edita ? '' : 'disabled title="Solo Admin puede cerrar o activar"'}><span class="pal"></span>${txt}<span class="est">${off(id) ? no : si}</span></button>`;

  /* datos */
  async function carga() {
    const j = async f => { const r = await fetch('data/' + f); if (!r.ok) throw new Error(f); return r.json(); };
    const [b, a, t] = await Promise.all([j('base.json'), j('agentes.json'), j('artefactos.json')]);
    B = Object.assign(b, { agentes: a, artefactos: t, areas: AREAS });
    for (const l of [B.personas, B.procesos, B.herramientas, a, t, B.fuentes, B.datos, B.reglas]) for (const o of l) X[o.id] = o;
    for (const d of B.datos) d.a = X[d.f].a;
    for (const g of a) { g.tk = g.log.reduce((s, l) => s + l[4] + l[5], 0); X[g.pr].ag = g.id; }
    for (const g of t) g.tk = g.gen.reduce((s, l) => s + l[5], 0);
  }
  const recP = p => B.matriz.filter(m => m.p === p), conR = r => B.matriz.filter(m => m.r === r);
  function eventos() {
    const e = [], t = ahora();
    for (const g of B.agentes) { for (const l of g.log) e.push({ t: l[1], p: l[2], r: g.id, k: 'ejec', x: 'Ejecutó el agente', f: l[0] }); for (const v of g.vers) e.push({ t: v.f, p: v.p, r: g.id, k: 'vers', x: `Publicó la versión ${v.v} de`, y: v.c }); }
    for (const g of B.artefactos) { for (const l of g.gen) e.push({ t: l[1], p: l[2], r: g.id, k: 'gen', x: 'Generó', f: l[0] }); for (const l of g.con) e.push({ t: l[1], p: l[2], r: g.id, k: 'con', x: { Descarga: 'Descargó', Comentario: 'Comentó', Consulta: 'Consultó' }[l[4]], f: l[0] }); for (const v of g.vers) e.push({ t: v.f, p: v.p, r: g.id, k: 'vers', x: `Publicó la versión ${v.v} de`, y: v.c }); }
    return (eventos.c = eventos.c || e.sort((a, b) => a.t < b.t ? 1 : -1)).filter(q => q.t <= t);
  }
  const verEv = f => {
    const c = S.hist.filter(h => X[h.id.split('__')[0]]).map(h => ({ t: h.ts, u: h.u, id: h.id, off: h.off, k: 'acc' }));
    return c.concat(eventos()).filter(e => { const base = e.k === 'acc' ? e.id.split('__')[0] : e.r; return (can(areaDe(base)) || e.p && can(areaDe(e.p)) && f && f.persona) && (!f || f(e, base)); }).sort((a, b) => a.t < b.t ? 1 : a.t > b.t ? -1 : 0);
  };
  function textoCambio(id, o) {
    const [p, r] = id.split('__');
    if (r) return `${o ? 'Quitó a' : 'Devolvió a'} ${enlP(p)} el acceso a ${enlR(r)}`;
    if (X[p].pu) return `${o ? 'Cerró' : 'Reactivó'} el acceso de IA de ${enlP(p)}`;
    return p.startsWith('ART-') ? `${o ? 'Retiró' : 'Republicó'} el artefacto ${enlR(p)}` : `${o ? 'Pausó' : 'Reactivó'} el agente ${enlR(p)}`;
  }
  function filaEv(e) {
    if (e.k === 'acc') return `<li><span class="logo ch" style="width:40px;height:40px;border-radius:50%">${ico('escudo')}</span><div class="t"><div class="nom"><b>${esc((USUARIOS[e.u] || { n: 'Admin' }).n)}</b>${pillA(areaDe(e.id.split('__')[0]))}</div><div class="acc">${textoCambio(e.id, e.off)}</div></div><time>${cuando(e.t)}</time></li>`;
    return `<li>${av(e.p, 40)}<div class="t"><div class="nom"><b>${enlP(e.p)}</b>${pillA(areaDe(e.p))}</div><div class="acc">${e.x} ${can(areaDe(e.r)) ? (e.r.startsWith('ART-') && e.k !== 'vers' ? 'el artefacto ' : '') + enlR(e.r) : 'un recurso de otra área'}${e.y && can(areaDe(e.r)) ? `: ${esc(e.y.charAt(0).toLowerCase() + e.y.slice(1))}` : ''}</div></div><time>${cuando(e.t)}</time></li>`;
  }
  const lista = (l, k, paso) => { const n = S.more[k] || paso; return l.length ? `<ul class="filas">${l.slice(0, n).map(filaEv).join('')}</ul>${l.length > n ? `<button class="btn mas" data-act="mas" data-k="${esc(k)}" data-n="${n + paso * 2}">Ver más (${num(l.length - n)})</button>` : ''}` : '<p class="suave">Todavía no hay actividad registrada.</p>'; };
  const reciente = (k, f) => `<section class="tarj"><h2>Actividad reciente</h2>${lista(verEv(f), k, 6)}</section>`;

  /* cambios de estado */
  function cambia(id, valor, sinDeshacer) {
    if (!U || !U.edita) return avisa('Solo Admin puede cerrar o activar accesos.');
    const h = { ts: ahora(), u: U.id, id, off: valor }; S.off[id] = { off: valor, ts: h.ts }; S.hist.unshift(h);
    const hid = h.ts.replace(/\D/g, '') + '-' + Math.random().toString(36).slice(2, 7);
    if (db) cambia.cola = (cambia.cola || Promise.resolve()).then(() => db.doc('estado/' + id).set({ off: valor, ts: h.ts, u: U.id })).then(() => db.doc('historial/' + hid).set(h)).catch(() => avisa('El cambio se ve aquí, pero no se pudo guardar.'));
    if (guardado === 'navegador') try { localStorage.setItem('dti-estado', JSON.stringify({ off: S.off, hist: S.hist.slice(0, 300) })); } catch (_) { }
    if (mapa) mapa.repinta(); pinta(true);
    const t = document.createElement('span'); t.innerHTML = textoCambio(id, valor); medir('cambio', sec(), t.textContent); if (!sinDeshacer) avisa(t.textContent + '.', () => cambia(id, !valor, true));
  }
  let relojA; function avisa(t, des) {
    const c = $('#aviso'), d = document.createElement('div'); d.append(t); if (des) { const b = document.createElement('button'); b.textContent = 'Deshacer'; b.style.whiteSpace = 'nowrap'; b.onclick = () => { c.replaceChildren(); des(); }; d.append(b); }
    c.replaceChildren(d); clearTimeout(relojA); relojA = setTimeout(() => c.replaceChildren(), 6000);
  }
  async function conecta() {
    if (!window.claude || !claude.use) { // página pública: los cambios se recuerdan solo en este navegador
      try { const g = JSON.parse(localStorage.getItem('dti-estado') || '{}'); S.off = g.off || {}; S.hist = Array.isArray(g.hist) ? g.hist.filter(h => h && X[String(h.id).split('__')[0]]) : []; localStorage.setItem('dti-estado', JSON.stringify({ off: S.off, hist: S.hist })); guardado = 'navegador'; } catch (_) { guardado = 'local'; }
      if (U) { if (mapa) mapa.repinta(); pinta(true); } return;
    }
    claude.use('sample').then(s => { sample = s; if (location.hash === '#copiloto') pinta(true); }).catch(() => { });
    const d = await claude.use('db').catch(() => null); if (!d) { guardado = 'local'; if (U) pinta(true); return; }
    db = d; const mal = () => { guardado = 'local'; if (U) pinta(true); };
    db.collection('estado').onSnapshot(s => { const o = {}; s.docs.forEach(q => { const v = q.data(); if (v) o[q.id] = { off: v.off === true, ts: String(v.ts || '') }; }); S.off = o; guardado = 'si'; if (mapa) mapa.repinta(); if (U) pinta(true); }, mal);
    db.collection('historial').orderBy('ts', 'desc').limit(300).onSnapshot(s => { S.hist = s.docs.map(q => q.data()).filter(v => v && typeof v.id === 'string' && typeof v.ts === 'string'); if (U) pinta(true); }, mal);
  }

  /* entrada */
  function entrada(err) {
    if (mapa) { mapa.cierra(); mapa = null; }
    app.className = ''; app.innerHTML = `<main class="entrada"><form id="f-acceso" autocomplete="off"><span class="logo">D-TI</span><div><h1>Entra al cerebro</h1><p class="suave min">Gobierno de IA. Prototipo con datos ficticios.</p></div>
      <div class="perfiles" role="group" aria-label="Elige un usuario"><button type="button" data-act="perfil" data-u="admin" aria-pressed="false"><b>Admin</b>Todas las áreas</button><button type="button" data-act="perfil" data-u="capitalhumano" aria-pressed="false"><b>Capital Humano</b>Solo su equipo</button></div>
      <label class="campo">Usuario<input id="usuario" name="u" autocapitalize="none" spellcheck="false" placeholder="admin o capitalhumano"></label><label class="campo">Clave de acceso<input id="clave" name="k" type="password" autocomplete="off"></label><p class="error" role="alert" id="err">${err || ''}</p><button class="btn negro">Entrar</button></form></main>`;
  }
  function entra(u, k) {
    const q = USUARIOS[norm(u).replace(/[\s_.-]/g, '')];
    if (!q || k.trim().toUpperCase() !== CLAVE) { medir('acceso_rechazado', 'entrada'); $('#err').textContent = 'El usuario o la clave no coinciden. Revisa ambos e intenta de nuevo.'; $('#clave').value = ''; $('#clave').focus(); return; }
    U = q; S.area = null; S.chat = []; S.tab = {}; S.more = {}; S.est = S.tipo = S.ev = 'todos'; try { sessionStorage.setItem('dti-u', q.id); } catch (_) { }
    medir('entrada', 'entrada', '', q.n); marco(); if (location.hash && location.hash !== '#empresa') location.hash = '#empresa'; else pinta();
  }
  function sale() { medir('salida', 'entrada'); U = null; ultima = ''; try { sessionStorage.removeItem('dti-u'); } catch (_) { } $('#aviso').replaceChildren(); history.replaceState(null, '', '#empresa'); entrada(); }

  /* estructura */
  const NAV = [['empresa', 'red', 'Empresa'], ['personas', 'persona', 'Personas'], ['agentes', 'rayo', 'Agentes'], ['artefactos', 'caja', 'Artefactos'], ['copiloto', 'chat', 'Copiloto'], ['historial', 'reloj', 'Historial']];
  function marco() {
    app.className = 'marco'; app.innerHTML = `<header class="barra"><button class="icono" data-act="menu" aria-label="Abrir menú">${ico('menu')}</button><b id="tit-m">Empresa</b><span class="logo ch">D-TI</span></header><button class="sombra" data-act="menu" aria-label="Cerrar menú"></button><aside class="lado" id="lado"></aside><main class="centro" id="centro" tabindex="-1"></main><div id="capa"></div>`; lado();
  }
  function lado() {
    const s = sec(), y = $('#lado').scrollTop, q = $('#q');
    if (q && document.activeElement === q) return;
    const mis = B.agentes.filter(g => can(g.a)).sort((a, b) => ORD.indexOf(a.a) - ORD.indexOf(b.a));
    $('#lado').innerHTML = `<div class="marca"><span class="logo">D-TI</span><span><b>D-TI</b><span>Cerebro · Gobierno de IA</span></span></div>
      <div class="busca" role="search">${ico('lupa')}<input id="q" type="search" placeholder="Buscar" aria-label="Buscar personas, agentes, procesos y artefactos" autocomplete="off"><div id="res"></div></div>
      <nav class="nav" aria-label="Secciones">${NAV.map((n, i) => `<a href="#${n[0]}" ${s === n[0] ? 'aria-current="page"' : ''} ${i === 4 ? 'style="margin-top:6px"' : ''}>${ico(n[1])}${n[2]}</a>`).join('')}</nav>
      <section class="grupo"><h2>Áreas</h2>${U.edita ? `<button class="area" data-act="area" data-a="" aria-pressed="${!S.area}"><span class="logo ch">D-TI</span><span class="n">Toda la organización</span></button>` : ''}${ORD.map(a => { const g = B.personas.filter(p => p.a === a); return can(a) ? `<button class="area" data-act="area" data-a="${a}" aria-pressed="${S.area === a || !U.edita}"><span class="pto" style="--c:${AREAS[a].c}"></span><span class="n">${AREAS[a].n}</span><span class="pila">${g.slice(0, 4).map(p => av(p.id, 22)).join('')}</span><span class="tot">${g.length}</span></button>` : `<button class="area" disabled title="Sin acceso"><span class="pto"></span><span class="n">${AREAS[a].n}</span>${ico('candado')}</button>`; }).join('')}</section>
      <section class="grupo subag"><h2>Agentes</h2>${mis.map(g => `<a href="#agente-${g.id}" class="${off(g.id) ? 'off' : ''}"><span class="pto" style="--c:${off(g.id) ? '#c3c9d4' : AREAS[g.a].c}"></span>${esc(g.n)}${off(g.id) ? ' · pausado' : ''}</a>`).join('')}</section>
      <div class="yo"><span class="logo ch">${U.edita ? 'AD' : 'CH'}</span><span><b>${U.n}</b>${U.d}</span><button class="icono" data-act="sale" aria-label="Cerrar sesión" title="Cerrar sesión">${ico('salir')}</button></div>`; $('#lado').scrollTop = y;
  }
  function busca(t) {
    const r = $('#res'), q = norm(t.trim()); if (q.length < 2) { r.innerHTML = ''; return; }
    const h = ver([...B.personas, ...B.agentes, ...B.artefactos, ...B.procesos, ...B.herramientas]).filter(o => norm(`${o.n} ${o.pu || ''} ${o.id} ${o.q || ''}`).includes(q)).slice(0, 9);
    r.innerHTML = `<div class="hallazgos">${h.length ? h.map(o => `<a href="${ruta(o.id)}">${o.pu ? av(o.id, 28) : o.id[0] === 'A' ? caja(o.id) : o.id[0] === 'T' ? sel1(o) : '<span class="cuad" style="margin:0 6px"></span>'}<span>${esc(o.n)}<small>${esc(o.pu || (o.id[0] === 'P' ? 'Proceso' : o.id[0] === 'T' ? 'Herramienta' : o.tipo || 'Agente'))} · ${AREAS[o.a].n}</small></span></a>`).join('') : '<p class="suave">Sin resultados dentro de tus permisos.</p>'}</div>`;
  }

  /* rutas */
  const ALIAS = { persona: 'personas', agente: 'agentes', artefacto: 'artefactos', proceso: 'empresa', herramienta: 'empresa', procesos: 'empresa', herramientas: 'empresa', reglas: 'empresa' };
  function parte() { const h = decodeURIComponent(location.hash.slice(1)) || 'empresa', i = h.indexOf('-'); return i < 0 ? [h, ''] : [h.slice(0, i), h.slice(i + 1)]; }
  const sec = () => { const p = parte()[0]; return ALIAS[p] || p; };
  let ultima = '';
  function pinta(mismo) {
    if (!U) return; const [p, id] = parte(), c = $('#centro'), clave = p + id, otra = clave !== ultima, y = c.scrollTop, fid = document.activeElement && document.activeElement.id; ultima = clave; if (otra && NAV.some(n => n[0] === sec())) medir('vista', sec(), id ? (X[id] ? (can(X[id].a) ? X[id].n : 'Contenido sin permiso') : '') : p === sec() ? '' : { procesos: 'Procesos', herramientas: 'Herramientas', reglas: 'Reglas y fuentes' }[p] || ''); if (!mismo) $('#app').classList.remove('abierto');
    if (mini) { mini.cierra(); mini = null; }
    lado(); $('#tit-m').textContent = (NAV.find(n => n[0] === sec()) || NAV[0])[2];
    const capa = p === 'proceso' || p === 'herramienta';
    if (p === 'empresa' || p === 'area' || capa && mapa || !PAG[p] && !capa) { vistaMapa(); if (!capa) { $('#capa').innerHTML = ''; } }
    else if (p !== 'copiloto' || otra || !$('.chat')) { if (mapa) { mapa.cierra(); mapa = null; } if (!capa) $('#capa').innerHTML = ''; }
    if (capa) { if (!mapa) vistaMapa(); if (!X[id] || !can(X[id].a)) $('#capa').innerHTML = panel(negado()); else { $('#capa').innerHTML = panel(p === 'proceso' ? pProceso(X[id]) : pHerr(X[id])); if (!mismo) { flota(''); mapa.elige(id, 210); } } if (!mismo) $('#capa .cerrar').focus({ preventScroll: true }); }
    else if (PAG[p]) {
      if (p === 'copiloto' && !otra && mismo) return pintaHilo();
      const o = id && X[id]; const html = id && ['persona', 'agente', 'artefacto'].includes(p) && (!o || !can(o.a)) ? `<div class="hoja">${negado()}</div>` : PAG[p](o, id);
      c.innerHTML = html + (p === 'copiloto' ? '' : botonCop()); c.scrollTop = otra ? 0 : y; if (otra && !mismo) c.focus({ preventScroll: true });
      if (p === 'copiloto') pintaHilo();
      const m = $('#mini'); if (m) mini = new Mapa(m, B, { puede: a => can(a), foco: m.dataset.a, estatico: true, apagado: off, alTocar() { } });
    }
    if (mismo && fid && fid !== 'q') { const e = document.getElementById(fid); if (e && document.activeElement !== e) e.focus({ preventScroll: true }); }
  }
  const negado = () => `<div class="vacio">${ico('candado')}<h2>Sin acceso</h2><p class="suave">Tu usuario no tiene permiso para ver este contenido.</p><p style="margin-top:14px"><a class="btn" href="#empresa">Volver al mapa</a></p></div>`;
  const panel = h => `<aside class="panel" aria-label="Detalle"><button class="icono cerrar" data-act="cierra" aria-label="Cerrar">${ico('x')}</button>${h}</aside>`;
  const botonCop = () => `<a class="btn negro boton-copiloto" href="#copiloto" aria-label="Preguntar al copiloto">${ico('destello')}<span>Copiloto</span></a>`;
  const saltos = p => [['empresa', 'Mapa'], ['procesos', 'Procesos'], ['herramientas', 'Herramientas'], ['reglas', 'Reglas y fuentes']].map(s => `<a href="#${s[0]}" ${s[0] === p ? 'aria-current="page"' : ''}>${s[1]}</a>`).join('');

  /* empresa: mapa */
  function vistaMapa() {
    const c = $('#centro'); if (mapa && $('#mapa')) return subt();
    if (mapa) mapa.cierra(); const n = k => ver(B[k]).length;
    c.innerHTML = `<div class="lienzo" id="lienzo"><canvas id="mapa" role="img" aria-label="Mapa de nodos con áreas, procesos, agentes, artefactos, herramientas y personas. Usa el buscador o las listas para llegar a cada elemento con teclado."></canvas><div class="cabm"><h1>Cerebro de la organización</h1><p class="suave min" id="subm"></p></div><nav class="saltos" aria-label="Vistas de Empresa">${saltos('empresa')}</nav>
      <ul class="leyenda"><li><i style="--c:#e3ae22"></i>${plural(n('procesos'), 'proceso', 'procesos')} y sus pasos</li><li><i style="--c:#b7bdc9"></i>Datos y reglas</li><li><i class="q" style="--c:#1f3f94"></i>${plural(n('agentes'), 'agente', 'agentes')} de IA</li><li><i class="q" style="--c:#14264f"></i>${plural(n('artefactos'), 'artefacto', 'artefactos')}</li><li><i style="--c:#fff;border:2px solid #d9533b"></i>${plural(n('herramientas'), 'herramienta', 'herramientas')}</li><li><i style="--c:#8a6a57"></i>${plural(n('personas'), 'persona', 'personas')}</li></ul>
      <div class="zoom"><button class="icono" data-act="zoom" data-f="1.4" aria-label="Acercar">${ico('mas')}</button><button class="icono" data-act="zoom" data-f="0.714" aria-label="Alejar">${ico('menos')}</button><button class="icono" data-act="centra" aria-label="Ver todo">${ico('centro')}</button></div><div id="flota"></div></div>${botonCop()}`;
    mapa = new Mapa($('#mapa'), B, { puede: can, foco: S.area, apagado: off, margen: innerWidth < 860 ? 60 : innerWidth < 1320 ? 70 : 0, alTocar: toca }); window.__mapa = mapa; subt();
  }
  function subt() { const e = verEv()[0]; const s = $('#subm'); if (s) s.textContent = (S.area ? AREAS[S.area].n + ' · ' : '') + (e ? 'Última actividad: ' + cuando(e.t).replace('Hoy', 'hoy').replace('Ayer', 'ayer') : ''); }
  const flota = h => { const f = $('#flota'); if (f) { f.innerHTML = h ? `<div class="flota">${h}</div>` : ''; $('#lienzo').classList.toggle('con-flota', !!h); } };
  function toca(n) {
    $('#capa').innerHTML = ''; if (parte()[0] !== 'empresa') { history.replaceState(null, '', '#empresa'); ultima = 'empresa'; }
    if (!n) { mapa.elige(null); return flota(''); }
    if (n.t === 'centro') return enfocaArea(null);
    if (n.t === 'area') { if (n.lock) return avisa('Tu usuario no tiene acceso a ' + n.n + '.'); return enfocaArea(S.area === n.a && U.edita ? null : n.a); }
    mapa.elige(n.id, n.t === 'persona' ? 0 : 210); const o = X[n.ir || n.id], pto = `<span class="pto" style="--c:${AREAS[n.a].c};display:inline-block;margin-right:7px"></span>`;
    if (n.t === 'persona') return flota(`${av(n.id, 58)}<div class="t"><b>${esc(n.n)}</b>${pto}${esc(n.sub)}<br><span class="suave min">${plural(mapa.vecinos(n.id), 'conexión', 'conexiones')}${off(n.id) ? ' · acceso IA cerrado' : ''}</span></div><a class="btn negro" href="#persona-${n.id}">Ver ficha ${ico('flecha')}</a>`);
    if (n.t === 'proceso' || n.t === 'tool') return location.hash = ruta(n.id);
    flota(''); $('#capa').innerHTML = panel(n.t === 'gris' ? pGris(X[n.id]) : n.t === 'arte' ? pArte(o) : pAgente(o)); 
  }
  function enfocaArea(a) { S.area = a; flota(''); $('#capa').innerHTML = ''; if (mapa) { mapa.elige(null); mapa.enfoca(a); subt(); } lado(); }
  const cajaP = (id, rol) => can(areaDe(id)) ? `<a class="caja" href="#persona-${id}">${av(id, 42)}<span>${esc(rol)}<b>${esc(X[id].n)}</b>${esc(X[id].pu)}</span></a>` : `<div class="caja">${av(id, 42)}<span>${esc(rol)}<b>${esc(nomP(id))}</b>Datos protegidos</span></div>`;
  const NIV = { N1: 'Dirige el área', N2: 'Gerencia', N3: 'Opera' };
  const gente = (r) => { const q = conR(r).sort((a, b) => X[a.p].niv < X[b.p].niv ? 1 : -1); return q.map(m => cajaP(m.p, m.ex ? 'Excepción entre áreas' : NIV[X[m.p].niv])).join('') || '<p class="suave min">Nadie tiene acceso directo.</p>'; };
  const pasosDe = g => `<ol class="pasos">${g.sub.map((s, i) => `<li><span class="no">${i + 1}</span><span>${esc(s.n)}<small>${esc(s.f)}</small></span></li>`).join('')}</ol>`;
  const sisDe = g => [...new Set(g.src.map(s => X[s.id].sis))].map(n => { const t = B.herramientas.find(h => h.n === n); return t ? chipR(t.id) : `<span class="chip">${esc(n)}</span>`; }).join('');
  function pProceso(p) {
    const g = p.ag && X[p.ag], v = g && g.vers[g.vers.length - 1];
    return `<p class="ceja"><span class="cuad"></span>Proceso · ${AREAS[p.a].n}</p><h2>${esc(p.n)}</h2><p class="suave min" style="margin:6px 0 14px">${g ? `Versión ${g.v} · actualizado ${dia(v.f).toLowerCase()}` : 'Todavía sin agente de IA'}</p><h3 class="rot">Personas con acceso</h3>${gente(p.id)}
      ${g ? `<h3 class="rot">Herramientas que lo alimentan</h3><div class="chips">${sisDe(g)}</div><h3 class="rot">Pasos automatizados</h3>${pasosDe(g)}<h3 class="rot">Agente de IA que lo usa</h3><a class="caja" href="#agente-${g.id}">${caja(g.id)}<span><b>${esc(g.n)}</b>${esc(g.q)}</span></a><h3 class="rot">Artefacto que produce</h3><a class="caja" href="#artefacto-ART-${g.id}">${caja('ART-' + g.id)}<span><b>${esc(X['ART-' + g.id].n)}</b>${esc(X['ART-' + g.id].tipo)}</span></a>` : '<div class="nota gris" style="margin-top:18px">Las fuentes no documentan pasos ni reglas para este proceso. Es candidato a documentarse antes de automatizar.</div>'}`;
  }
  function pHerr(t) { const ag = ver(B.agentes).filter(g => g.src.some(s => X[s.id].sis === t.n)), fu = B.fuentes.filter(f => f.sis === t.n && can(f.a)); return `<p class="ceja">${sel1(t)}Herramienta · ${AREAS[t.a].n}</p><h2>${esc(t.n)}</h2>${fu.length ? `<h3 class="rot">Fuente oficial de</h3>${fu.map(f => `<div class="caja"><span><b>${esc(f.n)}</b>Actualización: ${esc(f.act.toLowerCase())} · reuso ${esc(f.niv.toLowerCase())}</span></div>`).join('')}` : ''}<h3 class="rot">Agentes que la consultan</h3><div class="chips">${ag.map(g => chipR(g.id)).join('') || '<span class="suave min">Ninguno dentro de tus permisos.</span>'}</div><h3 class="rot">Personas con acceso</h3>${gente(t.id)}`; }
  function pAgente(g) { const u = [...g.log].reverse().find(l => l[1] <= ahora()); return `<p class="ceja">${caja(g.id)}Agente de IA · ${AREAS[g.a].n}</p><h2>${esc(g.n)}</h2><p class="suave min" style="margin-top:6px">${off(g.id) ? 'Pausado' : 'Activo'}${u ? ' · última ejecución ' + cuando(u[1]).toLowerCase() : ''}</p><p class="realce">${esc(g.q)}</p><h3 class="rot">Trabaja con estos datos</h3><div class="chips">${g.datos.map(d => `<span class="chip"><span class="cuad"></span>${esc(d)}</span>`).join('')}</div><h3 class="rot">Pasos</h3>${pasosDe(g)}<p style="margin-top:20px"><a class="btn negro" href="#agente-${g.id}">Ver agente completo ${ico('flecha')}</a></p>`; }
  function pArte(g) { return `<p class="ceja">${caja(g.id)}${esc(g.tipo)} · ${AREAS[g.a].n}</p><h2>${esc(g.n)}</h2><p style="margin:12px 0">${estR(g.id)}</p><div class="muestra"><img src="img/${g.id}.webp" alt="Muestra de ${esc(g.n)}"></div><p style="margin:16px 0">${esc(g.prop)}</p><a class="btn negro" href="#artefacto-${g.id}">Ver artefacto ${ico('flecha')}</a>`; }
  function pGris(o) { const esD = !!o.d, ag = ver(B.agentes).filter(g => esD ? g.datos.includes(o.n) : g.reg.includes(o.id)); return `<p class="ceja"><span class="cuad" style="--c:#b7bdc9"></span>${esD ? 'Dato oficial' : 'Regla ' + o.id}</p><h2>${esc(esD ? o.n : o.r)}</h2><p style="margin-top:10px">${esD ? esc(o.d) : 'Aplica cuando: ' + esc(o.c)}</p>${esD ? `<h3 class="rot">Fuente única</h3><div class="caja"><span><b>${esc(X[o.f].n)}</b>${esc(X[o.f].sis)}</span></div>` : ''}<h3 class="rot">Agentes que ${esD ? 'lo usan' : 'la aplican'}</h3><div class="chips">${ag.map(g => chipR(g.id)).join('')}</div>`; }

  /* piezas de páginas */
  const pieAreas = () => U.edita ? `<div class="filtros" role="group" aria-label="Filtrar por área"><button data-act="area" data-a="" id="fa-" aria-pressed="${!S.area}">Todas</button>${ORD.map(a => `<button data-act="area" data-a="${a}" id="fa-${a}" aria-pressed="${S.area === a}"><span class="pto" style="--c:${AREAS[a].c}"></span>${AREAS[a].n}</button>`).join('')}</div>` : `<div class="nota gris">Ves únicamente ${AREAS.H.n}. Las demás áreas están protegidas.</div>`;
  const filtro = (k, ops) => `<div class="filtros" role="group">${ops.map(o => `<button data-act="filtro" data-k="${k}" data-v="${esc(o[0])}" id="fi-${k}-${esc(norm(o[0]).replace(/\W/g, ''))}" aria-pressed="${S[k] === o[0]}">${esc(o[1])}</button>`).join('')}</div>`;
  const tabs = (id, l) => { const t = S.tab[id] || l[0][0]; return `<div class="tabs" role="tablist">${l.map(x => `<button role="tab" aria-selected="${t === x[0]}" data-act="tab" data-id="${id}" data-t="${x[0]}" id="tab-${x[0]}">${x[1]}</button>`).join('')}</div>`; };
  const tabla = (h, f) => `<div class="tabla"><table><thead><tr>${h.map(x => `<th class="${x[1] || ''}">${x[0]}</th>`).join('')}</tr></thead><tbody>${f.map(r => `<tr>${r.map((x, i) => `<td class="${h[i][1] || ''}">${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const larga = (k, h, f, paso) => { const n = S.more[k] || paso; return tabla(h, f.slice(0, n)) + (f.length > n ? `<button class="btn mas" data-act="mas" data-k="${k}" data-n="${n + 30}">Ver más (${num(f.length - n)})</button>` : ''); };
  const barras = (l, iv, a) => { const m = {}; l.forEach(r => { const k = r[1].slice(0, 7); m[k] = (m[k] || 0) + iv(r); }); const ks = ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'], mx = Math.max(1, ...ks.map(k => m[k] || 0)); return `<div class="barras" style="--c:${AREAS[a].c}">${ks.map(k => `<div><b>${num(m[k] || 0)}</b><i style="height:${(m[k] || 0) / mx * 72}%"></i>${MES[+k.slice(5) - 1]}</div>`).join('')}</div>`; };
  const porPersona = (l, iv) => { const m = {}; l.forEach(r => { const q = m[r[2]] = m[r[2]] || [0, 0]; q[0]++; q[1] += iv(r); }); return Object.entries(m).sort((a, b) => b[1][0] - a[1][0]); };
  const versiones = g => `<section class="tarj"><h2>Versiones y cambios</h2><ul class="filas">${[...g.vers].reverse().map((v, i) => `<li>${av(v.p, 38)}<div class="t"><div class="nom"><b>Versión ${v.v}</b>${i ? '' : '<span class="pill ok">Vigente</span>'}</div><div class="acc">${esc(v.c)}</div><small>${enlP(v.p)}</small></div><time>${dia(v.f)}</time></li>`).join('')}</ul></section>`;
  const reglas = g => `<section class="tarj"><h2>Reglas que aplica</h2><ul class="filas">${g.reg.map(r => { const q = X[r]; return `<li><span class="pill ${q.t === 'Común' ? 'no' : 'ex'}">${r}</span><div class="t"><b>${esc(q.r)}</b><small>Cuándo aplica: ${esc(q.c.charAt(0).toLowerCase() + q.c.slice(1))}</small></div><span class="der">${esc(q.t)}</span></li>`; }).join('')}</ul></section>`;

  /* diagrama nativo */
  function diagrama(cols, lig, nota) {
    const an = [185, 205, 150, 190], esp = [0, 262, 545, 770], alto = 62; const col = { f: ['#e8f0fd', '#8fb2ea', '#173a7a'], s: ['#f1eafb', '#b79be0', '#4a2a7d'], o: ['#1f3f94', '#1f3f94', '#fff'], t: ['#e5f5ee', '#86c5a7', '#14553a'], r: ['#eef1f7', '#c4cbd9', '#2c3240'] };
    const H = Math.max(...cols.map(c => c.n.length)) * (alto + 16) + 8, pos = {}; let s = '';
    const parte = (t, w) => { const m = Math.floor(w / 7.100), o = ['']; for (const p of t.split(' ')) { if ((o[o.length - 1] + ' ' + p).trim().length > m && o[o.length - 1]) o.push(p); else o[o.length - 1] = (o[o.length - 1] + ' ' + p).trim(); } return o.length > 3 ? [o[0], o[1], o[2] + '…'] : o; };
    cols.forEach((c, i) => { const y0 = (H - c.n.length * (alto + 16) + 16) / 2; c.n.forEach((n, j) => { pos[n[0]] = [esp[i], y0 + j * (alto + 16), an[i]]; }); });
    let L = '', R = ''; const visto = {};
    for (const [a, b, t] of lig) { const p = pos[a], q = pos[b]; if (!p || !q) continue; const x1 = p[0] + p[2], y1 = p[1] + alto / 2, x2 = q[0], y2 = q[1] + alto / 2, m = (x1 + x2) / 2; L += `<path d="M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2 - 5} ${y2}" fill="none" stroke="#a9b2c4" stroke-width="1.500" marker-end="url(#pf)"/>`; if (t && !visto[a]) { visto[a] = 1; R += `<text x="${p[0] + 10}" y="${p[1] + alto + 11}" font-size="10.500" fill="#6a7282">${esc(t)}</text>`; } }
    cols.forEach((c, i) => c.n.forEach(n => { const p = pos[n[0]], k = col[c.k], l = parte(n[1], an[i] - 20); s += `<g><rect x="${p[0]}" y="${p[1]}" width="${p[2]}" height="${alto}" rx="${c.k === 'o' ? 31 : 12}" fill="${k[0]}" stroke="${k[1]}"/>${l.map((t, z) => `<text x="${p[0] + p[2] / 2}" y="${p[1] + alto / 2 + 4.500 + (z - (l.length - 1) / 2) * 15.500}" text-anchor="middle" font-size="12.500" font-weight="500" fill="${k[2]}">${esc(t)}</text>`).join('')}</g>`; }));
    return `<div class="diag" tabindex="0" role="img" aria-label="Diagrama: ${esc(cols.map(c => c.n.map(n => n[1]).join(', ')).join('; después, '))}"><svg viewBox="-4 -26 968 ${H + 40}">${cols.map((c, i) => `<text x="${esp[i] + an[i] / 2}" y="-12" text-anchor="middle" font-size="11" font-weight="600" fill="#747c8c">${c.h}</text>`).join('')}<defs><marker id="pf" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#a9b2c4"/></marker></defs>${L}${s}${R}</svg></div>${nota ? `<div class="nota" style="margin:14px 0 0">${nota}</div>` : ''}`;
  }
  const reNota = g => { const r = X[g.reg[0]]; return `<b>${r.id}</b> ${esc(r.c)}: ${esc(r.r.charAt(0).toLowerCase() + r.r.slice(1))}.`; };
  const diagA = g => diagrama([{ h: 'Fuentes oficiales', k: 'f', n: g.src.map(s => [s.id, `${X[s.id].n} (${X[s.id].sis})`]) }, { h: 'Subagentes', k: 's', n: g.sub.map((s, i) => ['S' + i, `${i + 1}. ${s.n}`]) }, { h: 'Orquestador', k: 'o', n: [['O', g.n]] }, { h: 'Salidas', k: 't', n: g.out.map((o, i) => ['T' + i, o[0]]) }], [...g.e.map(e => [e[0], e[2], e[1]]), ...g.sub.map((_, i) => ['S' + i, 'O']), ...g.out.map((_, i) => ['O', 'T' + i])], reNota(g));
  const diagR = g => diagrama([{ h: 'Fuentes oficiales', k: 'f', n: g.src.map(s => [s.id, X[s.id].n]) }, { h: 'Agente de origen', k: 'o', n: [['A', X[g.ag].n]] }, { h: 'Artefacto', k: 's', n: [['R', g.n]] }, { h: 'Secciones', k: 't', n: g.out.map((o, i) => ['T' + i, o[0]]) }], [...g.src.map(s => [s.id, 'A', s.con]), ['A', 'R'], ...g.out.map((_, i) => ['R', 'T' + i])]);

  const nombre = p => p.n.split(' ')[0] === 'Ana' ? 'Ana Sofía' : p.n.split(' ')[0];
  const PAG = {
    procesos() { return `<div class="hoja"><div class="cab"><div><h1>Procesos</h1><p class="suave">${plural(enfoque(B.procesos).length, 'proceso', 'procesos')} · ${enfoque(B.procesos).filter(p => p.ag).length} con agente de IA</p></div></div><nav class="tabs" aria-label="Vistas de Empresa">${saltos('procesos')}</nav>${pieAreas()}${ORD.filter(a => can(a) && (!S.area || S.area === a)).map(a => `<h2 class="titarea"><span class="pto" style="--c:${AREAS[a].c}"></span>${AREAS[a].n}</h2><div class="fichas">${B.procesos.filter(p => p.a === a).map(p => `<a href="#proceso-${p.id}"><div class="fila"><span><span class="cuad"></span><h3>${esc(p.n)}</h3></span></div><p class="suave">${p.ag ? esc(X[p.ag].q) : 'Sin agente ni pasos documentados.'}</p><div class="pie"><span>${plural(conR(p.id).length, 'persona', 'personas')} con acceso</span><span>${p.ag ? 'Agente ' + esc(X[p.ag].n) + (off(p.ag) ? ' (pausado)' : '') : 'Sin agente'}</span></div></a>`).join('')}</div>`).join('')}</div>`; },
    herramientas() { return `<div class="hoja"><div class="cab"><div><h1>Herramientas</h1><p class="suave">Sistemas representados según la matriz maestra. En el prototipo no hay conexión real.</p></div></div><nav class="tabs" aria-label="Vistas de Empresa">${saltos('herramientas')}</nav>${pieAreas()}<section class="tarj"><ul class="filas">${enfoque(B.herramientas).map(t => { const f = B.fuentes.filter(q => q.sis === t.n), c = [...new Set(ver(B.agentes).flatMap(g => g.src.filter(s => X[s.id].sis === t.n).map(s => s.con)))]; return `<li>${sel1(t)}<div class="t"><a href="#herramienta-${t.id}"><b>${esc(t.n)}</b><small>${esc(f.map(q => q.n).join(', ') || 'Sin fuente de datos registrada')}</small></a></div>${pillA(t.a)}<span class="der">${c.length ? esc(c.join(', ')) : 'Sin agentes'}</span></li>`; }).join('')}</ul></section></div>`; },
    reglas() {
      const us = r => ver(B.agentes).filter(g => g.reg.includes(r.id) && (!S.area || g.a === S.area)), rs = B.reglas.filter(r => us(r).length), fs = B.fuentes.filter(f => can(f.a) && (!S.area || f.a === S.area) || ver(B.agentes).some(g => (!S.area || g.a === S.area) && g.src.some(s => s.id === f.id)));
      return `<div class="hoja"><div class="cab"><div><h1>Reglas y fuentes</h1><p class="suave">Qué obliga a cada agente y de dónde toma sus datos.</p></div></div><nav class="tabs" aria-label="Vistas de Empresa">${saltos('reglas')}</nav>${pieAreas()}<section class="tarj"><h2>Reglas de gobierno</h2>${tabla([['Regla'], ['Cuándo aplica', 'a'], ['Qué exige', 'a'], ['Agentes', 'a']], rs.map(r => [`<span class="pill ${r.t === 'Común' ? 'no' : 'ex'}">${r.id}</span>`, esc(r.c), esc(r.r), us(r).length === ver(B.agentes).length && us(r).length > 4 ? 'Todos' : us(r).map(g => enlR(g.id)).join(', ')]))}</section><section class="tarj"><h2>Fuentes oficiales y reuso</h2>${tabla([['Fuente', 'a'], ['Sistema'], ['Área dueña'], ['Actualización'], ['Agentes', 'd'], ['Reuso']], fs.map(f => [`<b>${esc(f.n)}</b>`, esc(f.sis), pillA(f.a), esc(f.act), num(ver(B.agentes).filter(g => g.src.some(s => s.id === f.id)).length), can(f.a) && U.edita ? esc(f.niv) : 'Dentro de tu área']))}</section></div>`;
    },
    personas() { const l = enfoque(B.personas); return `<div class="hoja"><div class="cab"><div><h1>Personas</h1><p class="suave">${plural(l.length, 'persona', 'personas')} · ${l.filter(p => off(p.id)).length} con acceso de IA cerrado</p></div></div>${pieAreas()}${ORD.filter(a => l.some(p => p.a === a)).map(a => `<h2 class="titarea"><span class="pto" style="--c:${AREAS[a].c}"></span>${AREAS[a].n}</h2><div class="gente">${l.filter(p => p.a === a).map(p => `<a href="#persona-${p.id}">${av(p.id, 58)}<span><b>${esc(p.n)}</b><small>${esc(p.pu)}</small><small>${p.jefe ? 'Reporta a ' + esc(nomP(p.jefe)) : 'Máximo nivel'}</small>${off(p.id) ? '<span class="pill no">Acceso IA: cerrado</span>' : ''}</span></a>`).join('')}</div>`).join('')}${reciente('ev-per', (e, b) => !S.area || areaDe(e.p || b) === S.area)}</div>`; },
    persona(p) {
      const t = S.tab[p.id] || 'resumen', R = recP(p.id), de = k => R.filter(m => m.r[0] === k), cer = off(p.id), eq = B.personas.filter(q => q.jefe === p.id), corta = m => off(kg(p.id, m.r)), A = AREAS[p.a]; let h = '';
      const ex = R.filter(m => m.ex);
      if (t === 'resumen') h = `<section class="tarj"><h2>Sobre ${esc(nombre(p))}</h2><p>${esc(p.fn)}. Forma parte de ${esc(p.dep === 'Dirección del área' ? 'la dirección del área' : p.dep)}.</p></section><div class="dos"><section class="tarj"><h2>Reporta a</h2>${p.jefe ? cajaP(p.jefe, 'Jefatura directa') : '<p class="suave">Máximo nivel de la organización.</p>'}</section><section class="tarj"><h2>Su equipo</h2>${eq.length ? `<div class="chips">${eq.map(q => can(q.a) ? `<a class="chip" href="#persona-${q.id}">${av(q.id, 26)}${esc(q.n)}</a>` : `<span class="chip">${av(q.id, 26)}${esc(nomP(q.id))}</span>`).join('')}</div>` : '<p class="suave">No tiene personas a cargo.</p>'}</section></div><section class="tarj"><h2>Procesos en los que participa</h2><ul class="filas">${de('P').map(m => `<li><span class="cuad" style="--c:${AREAS[areaDe(m.r)].c}"></span><div class="t"><b>${can(areaDe(m.r)) ? enlR(m.r) : esc(X[m.r].n)}</b>${m.ex ? `<small>${esc(m.ex)}</small>` : ''}</div>${m.ex ? '<span class="pill ex">Excepción</span>' : estadoPr(m.r)}</li>`).join('')}</ul></section>${filas('Actividad reciente', p, 4)}`;
      else if (t === 'trabajo') h = `${cer ? '<div class="nota">El acceso está cerrado, pero todo lo construido permanece en la organización.</div>' : ''}${de('P').map(m => { const g = X[m.r].ag && X[X[m.r].ag]; return `<section class="tarj"><div class="titulo" style="margin:0"><div><h2><span class="cuad" style="--c:${AREAS[areaDe(m.r)].c};display:inline-block;margin-right:9px"></span>${esc(X[m.r].n)}</h2><p class="suave min">${m.ex ? esc(m.ex) : g ? esc(g.q) : 'Sin agente de IA'}</p></div>${m.ex ? '<span class="pill ex">Excepción</span>' : estadoPr(m.r)}</div>${g && can(g.a) ? `<h3 class="rot">Documentos que usa</h3><div class="chips">${g.datos.map(d => `<span class="chip"><span class="cuad"></span>${esc(d)}</span>`).join('')}${chipR('ART-' + g.id)}</div>` : ''}</section>`; }).join('')}<section class="tarj"><h2>Agentes y herramientas que usa</h2><div class="chips">${[...de('A'), ...de('T')].map(m => can(areaDe(m.r)) ? chipR(m.r) : `<span class="chip">${sel1(X[m.r])}${esc(X[m.r].n)}</span>`).join('')}</div></section>`;
      else if (t === 'acceso') h = `<section class="tarj"><h2>Partes del cerebro que puede ver</h2><p class="suave min">La IA solo responde con lo que esta persona tiene permitido ver.</p>${interr(p.id, 'Acceso al cerebro', 'Activo', 'Cerrado')}${U.edita ? '' : '<p class="suave min" style="margin-top:8px">Tu usuario puede consultar los accesos. Solo Admin puede cerrarlos o activarlos.</p>'}<canvas class="mini" id="mini" data-a="${p.a}" role="img" aria-label="Zona visible del mapa: ${A.n}" style="${cer ? 'filter:grayscale(1);opacity:.4' : ''}"></canvas><div class="permisos">${ORD.map(a => { const e = ex.filter(m => areaDe(m.r) === a), si = !cer && (a === p.a || e.length); return `<div class="permiso ${si ? 'si' : ''}" style="--c:${AREAS[a].c}"><span class="bola">${ico(a)}</span><span>${AREAS[a].n}${e.length ? `<small class="suave" style="display:block;font-weight:400;font-size:13px;line-height:1.4">${e.map(m => `${esc(X[m.r].n)}: ${esc(m.ex.charAt(0).toLowerCase() + m.ex.slice(1))}`).join('<br>')}</small>` : ''}</span><span class="der">${si ? ico('check') + (a === p.a ? 'Visible' : 'Solo ' + plural(e.length, 'recurso', 'recursos')) : ico('candado') + 'Sin acceso'}</span></div>`; }).join('')}</div></section><section class="tarj"><h2>Permisos por recurso</h2><p class="suave min">Cada recurso asignado en la matriz se puede cerrar por separado.</p><div class="permisos">${R.map(m => { const id = kg(p.id, m.r), on = !corta(m); return `<button class="interr" role="switch" aria-checked="${on && !cer}" data-act="cambia" data-id="${id}" id="sw-${id}" ${U.edita && !cer ? '' : 'disabled'}><span class="pal"></span><span>${esc(X[m.r].n)}${m.ex ? ' <span class="pill ex">Excepción</span>' : ''}</span><span class="est">${cer ? 'Cerrado' : on ? { P: 'Proceso', T: 'Herramienta', A: 'Agente' }[m.r[0]] : 'Cerrado'}</span></button>`; }).join('')}</div></section>`;
      else if (t === 'actividad') h = filas('Actividad reciente', p, 15);
      else { const c = contexto(p); h = `<section class="tarj"><div class="titulo"><div><h2>Contexto de IA</h2><p class="suave min">Lo que el copiloto sabe de ${esc(nombre(p))} y los límites con los que responde.</p></div><button class="btn" data-act="copia">${ico('copiar')}Copiar</button></div><pre class="ctx" id="ctx">${esc(c)}</pre></section>`; }
      return `<div class="hoja ficha"><a class="volver" href="#personas">${ico('atras')}Personas</a><div class="quien">${av(p.id, 112)}<div><h1>${esc(p.n)}</h1><p>${esc(p.pu)}</p><div class="chips"><span class="pill" style="--c:${A.c}">${ico(p.a)}${A.n}</span><span class="pill ${cer ? 'no' : ''}" style="${cer ? '' : '--c:#0b0b0f'}">${ico('destello')}Acceso IA: ${cer ? 'cerrado' : A.n}</span></div></div></div>${tabs(p.id, [['resumen', 'Resumen'], ['trabajo', 'Trabajo'], ['acceso', 'Acceso a IA'], ['actividad', 'Actividad'], ['contexto', 'Contexto de IA']])}${h}</div>`;
    },
    agentes() {
      const l = enfoque(B.agentes).filter(g => S.est === 'todos' || (S.est === 'activos') === !off(g.id)), t = enfoque(B.agentes);
      return `<div class="hoja"><div class="cab"><div><h1>Agentes</h1><p class="suave">${plural(t.length, 'agente', 'agentes')} · ${t.filter(g => !off(g.id)).length} activos</p></div></div><div class="kpis"><div><b>${num(t.reduce((s, g) => s + g.log.length, 0))}</b><span>ejecuciones, jul–dic 2026</span></div><div><b>${num(t.reduce((s, g) => s + g.tk, 0))}</b><span>tokens consumidos</span></div><div><b>${num(t.reduce((s, g) => s + g.sub.length, 0))}</b><span>subagentes</span></div></div>${pieAreas()}${filtro('est', [['todos', 'Todos los estados'], ['activos', 'Activos'], ['pausados', 'Pausados']])}${l.length ? `<div class="fichas">${l.map(g => `<a href="#agente-${g.id}"><div class="fila"><span>${caja(g.id)}<h2>${esc(g.n)}</h2></span>${estA(g.id)}</div><p>${esc(g.q)}</p><div class="chips">${pillA(g.a)}<span class="pill no">${esc(X[g.pr].n)}</span></div><div class="pie"><span>v${g.v}</span><span>${plural(g.log.length, 'ejecución', 'ejecuciones')}</span><span>${num(g.tk)} tokens</span></div></a>`).join('')}</div>` : '<div class="vacio"><p>No hay agentes con ese estado en esta área.</p></div>'}${reciente('ev-ag', (e, b) => b[0] === 'A' && !b.startsWith('ART-') && b.length === 3 && (!S.area || areaDe(b) === S.area))}</div>`;
    },
    agente(g) {
      const t = S.tab[g.id] || 'resumen', q = porPersona(g.log, r => r[4] + r[5]); let h = '';
      if (t === 'resumen') h = `<section class="tarj"><h2>Propósito</h2><p>${esc(g.prop)}</p></section><section class="tarj"><h2>Diagrama de subagentes</h2>${diagA(g)}</section><section class="tarj"><h2>Subagentes</h2>${pasosDe(g)}</section><section class="tarj"><h2>Quién lo usa</h2><ul class="filas">${q.map(([p, v]) => `<li>${av(p, 40)}<div class="t"><b>${enlP(p)}</b><small>${can(areaDe(p)) ? esc(X[p].pu) : 'Datos protegidos'}${off(p) || off(kg(p, g.id)) ? ' · acceso cerrado' : ''}</small></div><span class="pill ${(g.quien.find(z => z[0] === p) || [])[1] === 'Asignado' ? 'ok' : 'no'}">${(g.quien.find(z => z[0] === p) || [, ''])[1]}</span><span class="der">${plural(v[0], 'ejecución', 'ejecuciones')}</span></li>`).join('')}</ul></section><section class="tarj"><h2>Artefacto que produce</h2><a class="caja" href="#artefacto-ART-${g.id}">${caja('ART-' + g.id)}<span><b>${esc(X['ART-' + g.id].n)}</b>${esc(X['ART-' + g.id].tipo)} en ${esc(X['ART-' + g.id].her)}</span></a></section>`;
      else if (t === 'fuentes') h = `<section class="tarj"><h2>Fuentes de origen y conexión</h2>${tabla([['Fuente', 'a'], ['Área dueña'], ['Conexión'], ['Acceso'], ['Datos que consume', 'a']], g.src.map(s => [`<b>${esc(X[s.id].n)}</b><br><span class="suave">${esc(X[s.id].sis)}</span>`, pillA(X[s.id].a), `${esc(s.con)}<br><span class="suave">${esc(s.det)}</span>`, esc(s.acc), esc(s.dat)]))}</section><section class="tarj"><h2>Salidas</h2>${tabla([['Salida', 'a'], ['Formato'], ['Destino', 'a'], ['Frecuencia']], g.out.map(o => [`<b>${esc(o[0])}</b>`, ...o.slice(1).map(esc)]))}</section>`;
      else if (t === 'reglas') h = reglas(g); else if (t === 'versiones') h = versiones(g);
      else if (t === 'consumo') h = `<div class="kpis"><div><b>${num(g.log.length)}</b><span>ejecuciones</span></div><div><b>${num(g.tk)}</b><span>tokens</span></div><div><b>${num(Math.floor(g.tk / g.log.length))}</b><span>tokens por ejecución</span></div></div><section class="tarj"><h2>Tokens por mes, 2026</h2>${barras(g.log, r => r[4] + r[5], g.a)}</section><section class="tarj"><h2>Consumo por persona</h2>${tabla([['Persona', 'a'], ['Ejecuciones', 'd'], ['Tokens', 'd']], q.map(([p, v]) => [pers(p), num(v[0]), num(v[1])]))}</section>`;
      else h = `<section class="tarj"><h2>Bitácora de ejecuciones</h2>${larga('b' + g.id, [['Folio'], ['Fecha y hora'], ['Persona', 'a'], ['Versión'], ['Entrada', 'd'], ['Salida', 'd'], ['Total', 'd']], [...g.log].reverse().map(r => [r[0], cuando(r[1]), pers(r[2], 26), r[3], num(r[4]), num(r[5]), `<b>${num(r[4] + r[5])}</b>`]), 15)}</section>`;
      return `<div class="hoja ficha ancha"><a class="volver" href="#agentes">${ico('atras')}Agentes</a><div class="titulo"><div><p class="ceja">${caja(g.id)}Agente de IA · ${AREAS[g.a].n}</p><h1>${esc(g.n)}</h1><p style="margin-top:6px">${esc(g.q)}</p><p class="suave min" style="margin-top:4px">Versión ${g.v} · Proceso: ${enlR(g.pr)}</p></div>${interr(g.id, 'Agente', 'Activo', 'Pausado', 1)}</div>${off(g.id) ? '<div class="nota">Agente pausado. El copiloto no lo consulta y su artefacto deja de actualizarse. Su historial se conserva.</div>' : ''}${tabs(g.id, [['resumen', 'Resumen'], ['fuentes', 'Fuentes y salidas'], ['reglas', 'Reglas'], ['versiones', 'Versiones'], ['consumo', 'Consumo'], ['bitacora', 'Bitácora']])}${h}</div>`;
    },
    artefactos() {
      const t = enfoque(B.artefactos), tipos = [...new Set(ver(B.artefactos).map(g => g.tipo))], l = t.filter(g => S.tipo === 'todos' || g.tipo === S.tipo);
      return `<div class="hoja"><div class="cab"><div><h1>Artefactos</h1><p class="suave">${plural(t.length, 'artefacto', 'artefactos')} · ${t.filter(g => !off(g.id)).length} publicados</p></div></div>${pieAreas()}${filtro('tipo', [['todos', 'Todos los tipos'], ...tipos.map(x => [x, x])])}${l.length ? `<div class="fichas">${l.map(g => `<a href="#artefacto-${g.id}"><div class="foto ${off(g.id) ? 'retirado' : ''}"><img loading="lazy" src="img/${g.id}.webp" alt="">${off(g.id) ? '<span class="pill no">Retirado</span>' : ''}</div><h2>${esc(g.n)}</h2><div class="chips">${pillA(g.a)}<span class="pill no">${esc(g.tipo)}</span></div><div class="pie"><span>v${g.v}</span><span>Agente ${esc(X[g.ag].n)}</span><span>${plural(g.con.length, 'consulta', 'consultas')}</span></div></a>`).join('')}</div>` : '<div class="vacio"><p>No hay artefactos de ese tipo en esta área.</p></div>'}${reciente('ev-ar', (e, b) => b.startsWith('ART-') && (!S.area || areaDe(b) === S.area))}</div>`;
    },
    artefacto(g) {
      const t = S.tab[g.id] || 'resumen', f = X[g.ag]; let h = '';
      if (t === 'resumen') h = `<div class="muestra ${off(g.id) ? 'retirado' : ''}" style="margin-bottom:16px"><img src="img/${g.id}.webp" alt="Muestra con datos ficticios de ${esc(g.n)}">${off(g.id) ? '<span class="pill no">Retirado</span>' : ''}</div><section class="tarj"><h2>Propósito</h2><p>${esc(g.prop)}</p></section><section class="tarj"><h2>Cómo se construye</h2>${diagR(g)}<p class="suave min" style="margin-top:12px">${esc(g.pub)}</p></section><section class="tarj"><h2>Secciones</h2>${tabla([['Sección', 'a'], ['Indicador de ejemplo', 'a']], g.out.map(o => [`<b>${esc(o[0])}</b>`, esc(o[1])]))}</section>`;
      else if (t === 'componentes') h = `<section class="tarj"><h2>Agente de origen</h2><a class="caja" href="#agente-${f.id}">${caja(f.id)}<span><b>${esc(f.n)}</b>${esc(f.q)}</span></a></section><section class="tarj"><h2>Componentes que lo construyen</h2><ol class="pasos">${g.comp.map((c, i) => `<li><span class="no">${i + 1}</span><span>${esc(c[0])}<small>${esc(c[1])}</small></span></li>`).join('')}</ol></section><section class="tarj"><h2>Fuentes</h2>${tabla([['Fuente', 'a'], ['Sistema'], ['Conexión'], ['Datos', 'a']], g.src.map(s => [`<b>${esc(X[s.id].n)}</b>`, esc(X[s.id].sis), esc(s.con), esc(s.dat)]))}</section>`;
      else if (t === 'reglas') h = reglas(g); else if (t === 'versiones') h = versiones(g);
      else if (t === 'uso') { const m = {}; g.gen.forEach(r => { (m[r[2]] = m[r[2]] || [0, 0, 0])[0]++; m[r[2]][2] += r[5]; }); g.con.forEach(r => { (m[r[2]] = m[r[2]] || [0, 0, 0])[1]++; }); h = `<div class="kpis"><div><b>${num(g.gen.length)}</b><span>generaciones</span></div><div><b>${num(g.con.length)}</b><span>consultas, descargas y comentarios</span></div><div><b>${num(g.tk)}</b><span>tokens de generación</span></div></div><section class="tarj"><h2>Consultas por mes, 2026</h2>${barras(g.con, () => 1, g.a)}</section><section class="tarj"><h2>Personas que lo usan</h2>${tabla([['Persona', 'a'], ['Generaciones', 'd'], ['Consultas y otros', 'd'], ['Tokens', 'd']], Object.entries(m).sort((a, b) => b[1][0] + b[1][1] - a[1][0] - a[1][1]).map(([p, v]) => [pers(p), ...v.map(num)]))}</section>`; }
      else h = `<section class="tarj"><h2>Generaciones</h2>${larga('g' + g.id, [['Folio'], ['Fecha y hora'], ['Persona', 'a'], ['Versión'], ['Ejecución'], ['Tokens', 'd']], [...g.gen].reverse().map(r => [r[0], cuando(r[1]), pers(r[2], 26), r[3], r[4], num(r[5])]), 10)}</section><section class="tarj"><h2>Consultas, descargas y comentarios</h2>${larga('c' + g.id, [['Folio'], ['Fecha y hora'], ['Persona', 'a'], ['Acción'], ['Versión']], [...g.con].sort((a, b) => a[1] < b[1] ? 1 : -1).map(r => [r[0], cuando(r[1]), pers(r[2], 26), r[4], r[3]]), 10)}</section>`;
      return `<div class="hoja ficha ancha"><a class="volver" href="#artefactos">${ico('atras')}Artefactos</a><div class="titulo"><div><p class="ceja">${caja(g.id)}${esc(g.tipo)} · ${AREAS[g.a].n}</p><h1>${esc(g.n)}</h1><p class="suave min" style="margin-top:6px">Versión ${g.v} · ${esc(g.her)} · Agente de origen: ${enlR(g.ag)}</p></div>${interr(g.id, 'Artefacto', 'Publicado', 'Retirado', 1)}</div>${off(g.id) ? '<div class="nota">Artefacto retirado. Ya no está disponible para consulta y su historial se conserva.</div>' : off(g.ag) ? `<div class="nota">El agente ${esc(f.n)} está pausado, así que este artefacto no recibe actualizaciones.</div>` : ''}${tabs(g.id, [['resumen', 'Resumen'], ['componentes', 'Componentes'], ['reglas', 'Reglas'], ['versiones', 'Versiones'], ['uso', 'Uso'], ['bitacora', 'Bitácora']])}${h}</div>`;
    },
    historial() { const l = verEv((e, b) => (S.ev === 'todos' || e.k === S.ev) && (!S.area || areaDe(b) === S.area)); return `<div class="hoja ficha"><div class="cab"><div><h1>Historial</h1><p class="suave">${plural(l.length, 'registro', 'registros')} con persona, acción, fecha y hora${guardado === 'local' ? '. Los cambios de acceso de esta visita no se guardan' : guardado === 'navegador' ? '. Los cambios de acceso se guardan solo en este navegador' : ''}</p></div></div>${pieAreas()}${filtro('ev', [['todos', 'Todo'], ['acc', 'Accesos y estados'], ['ejec', 'Ejecuciones'], ['gen', 'Generaciones'], ['con', 'Consultas'], ['vers', 'Versiones']])}<section class="tarj">${S.ev === 'acc' && !l.length ? '<p class="suave">Aún no se ha cerrado ni activado nada. Cada cambio aparecerá aquí.</p>' : lista(l, 'ev-h', 20)}</section></div>`; },
    copiloto() { return `<div class="chat"><header><span class="logo">D-TI</span><div><h1>Copiloto de D-TI</h1><p class="suave min">Responde con permisos de ${esc(U.n)}</p></div></header><div class="hilo" id="hilo" aria-live="polite"></div><form class="pide" id="f-chat"><textarea id="preg" rows="1" aria-label="Pregunta al copiloto" placeholder="Pregunta sobre personas, agentes o procesos"></textarea><button class="btn negro" aria-label="Enviar">${ico('enviar')}</button></form><p class="pieq">Datos ficticios. ${sample ? 'Las respuestas las redacta Claude.' : 'Respuestas armadas con los registros del prototipo.'}</p></div>`; }
  };
  const estadoPr = r => { const g = X[r].ag; return !g ? '<span class="pill no">Sin agente</span>' : off(g) ? '<span class="pill no">Agente pausado</span>' : '<span class="pill ok">Con agente activo</span>'; };
  const filas = (t, p, n) => { const f = e => e.p === p.id || e.k === 'acc' && e.id.split('__')[0] === p.id; f.persona = true; return `<section class="tarj"><h2>${t}</h2>${lista(verEv(f), 'p' + n + p.id, n)}</section>`; };
  function contexto(p) {
    const R = recP(p.id).filter(m => !off(kg(p.id, m.r))), g = k => R.filter(m => m.r[0] === k).map(m => X[m.r].n + (m.ex ? ' (excepción)' : '')).join(', ') || 'ninguno';
    return `Persona: ${p.n} (${p.id})\nPuesto: ${p.pu}\nÁrea: ${AREAS[p.a].n} · ${p.dep}\nReporta a: ${p.jefe ? nomP(p.jefe) : 'nadie (máximo nivel)'}\nFunción: ${p.fn}\n\n` + (off(p.id) ? 'ACCESO CERRADO: el copiloto no responde a esta persona.' : `Procesos: ${g('P')}\nHerramientas: ${g('T')}\nAgentes que puede consultar: ${g('A')}\n\nLímites:\n- Responder solo con información de ${AREAS[p.a].n} y sus excepciones autorizadas.\n- ${X.RG01.r}.\n- ${X.RG04.r}.\n- ${X.RG05.r}.`);
  }

  /* copiloto */
  const SUG = () => U.edita ? ['¿Quién trabajó con agentes de Ventas y Operaciones en diciembre?', '¿Qué agentes consumen más tokens?', '¿Qué procesos todavía no tienen agente?'] : ['¿Quién trabajó con los agentes de Capital Humano en diciembre?', '¿Qué regla detiene la nómina?', '¿Qué procesos de mi área no tienen agente?'];
  const chipsAg = ids => ids.length ? `<div class="fuentes">${ico('destello')}Consultó ${plural(ids.length, 'agente', 'agentes')} ${ids.map(i => `<a class="chip" href="#agente-${i}"><span class="pto" style="--c:${AREAS[X[i].a].c}"></span>${esc(X[i].n)}</a>`).join('')}</div>` : '';
  function md(t) { // subconjunto seguro: escapa primero, luego negritas, listas y tablas
    const o = []; let l = t.replace(/\r/g, '').split('\n'), i = 0; const en = s => { let h = esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '$1'); return h; };
    while (i < l.length) {
      if (/^\s*\|/.test(l[i])) { const f = []; while (i < l.length && /^\s*\|/.test(l[i])) f.push(l[i++].trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim())); const c = f.filter(r => !r.every(x => /^:?-+:?$/.test(x))); const cel = s => { const p = ver(B.personas).find(q => q.n === s.replace(/\*/g, '')); return p ? pers(p.id, 30) : en(s); }; o.push(`<div class="tabla"><table><thead><tr>${c[0].map(x => `<th>${en(x)}</th>`).join('')}</tr></thead><tbody>${c.slice(1).map(r => `<tr>${r.map(x => `<td>${cel(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`); }
      else if (/^\s*([-*•]|\d+\.)\s+/.test(l[i])) { const n = /^\s*\d/.test(l[i]), f = []; while (i < l.length && /^\s*([-*•]|\d+\.)\s+/.test(l[i])) f.push(l[i++].replace(/^\s*([-*•]|\d+\.)\s+/, '')); o.push(`<${n ? 'ol' : 'ul'}>${f.map(x => `<li>${en(x)}</li>`).join('')}</${n ? 'ol' : 'ul'}>`); }
      else { const s = l[i++].replace(/^#+\s*/, '').trim(); if (s) o.push(`<p>${en(s)}</p>`); }
    } return o.join('');
  }
  function pintaHilo() {
    const h = $('#hilo'); if (!h) return;
    h.innerHTML = S.chat.length ? S.chat.map(m => m.y ? `<div class="mio">${esc(m.y)}</div>` : `<div class="suyo"><span class="logo ch">D-TI</span><div>${m.t ? chipsAg(m.ag || []) + md(m.t) : '<p class="suave puntos">Consultando agentes</p>'}</div></div>`).join('') : `<p class="suave">Puedes preguntar por personas, agentes, procesos, reglas o consumo.</p><div class="sug">${SUG().map(s => `<button data-act="sug">${esc(s)}</button>`).join('')}</div>`; const u = h.querySelectorAll('.mio'); if (u.length) h.scrollTop = u[u.length - 1].offsetTop - h.offsetTop - 16;
  }
  function datosPermitidos() {
    const act = verEv(e => e.k !== 'con').slice(0, U.edita ? 90 : 60).map(e => e.k === 'acc' ? `${e.t.slice(0, 16)} Admin ${e.off ? 'cerró/pausó' : 'activó'} ${e.id.split('__').map(i => can(areaDe(i)) ? X[i].n : nomR(i)).join(' → ')}` : `${e.t} ${nomP(e.p)}: ${e.x} ${nomR(e.r)}`);
    return JSON.stringify({ personas: ver(B.personas).map(p => [p.n, p.pu, AREAS[p.a].n, p.dep, p.jefe ? 'jefe: ' + nomP(p.jefe) : '', off(p.id) ? 'ACCESO CERRADO' : 'acceso activo', recP(p.id).filter(m => !off(kg(p.id, m.r))).map(m => X[m.r].n).join(', ')]), agentes: ver(B.agentes).map(g => ({ id: g.id, nombre: g.n, area: AREAS[g.a].n, hace: g.q, proceso: X[g.pr].n, estado: off(g.id) ? 'pausado' : 'activo', version: g.v, ejecuciones: g.log.length, tokens: g.tk, ejecuciones_dic: porPersona(g.log.filter(r => r[1] >= '2026-12'), () => 0).map(([p, v]) => nomP(p) + ' ' + v[0]), subagentes: g.sub.map(s => s.n), fuentes: g.src.map(s => X[s.id].n), reglas: g.reg, artefacto: X['ART-' + g.id].n, tipo: X['ART-' + g.id].tipo, publicado: !off('ART-' + g.id) })), procesos: ver(B.procesos).map(p => [p.n, AREAS[p.a].n, p.ag ? 'agente ' + X[p.ag].n : 'sin agente']), reglas: B.reglas.filter(r => ver(B.agentes).some(g => g.reg.includes(r.id))).map(r => [r.id, r.c, r.r]), actividad_reciente: act });
  }
  function local(q) {
    const n = norm(q), ag = ver(B.agentes), act = ag.filter(g => !off(g.id));
    const ajena = ORD.find(a => !can(a) && new RegExp('\\b' + norm(AREAS[a].n) + '\\b').test(n)); if (ajena) return { t: `Tu usuario no tiene permiso para consultar ${AREAS[ajena].n}. Puedo responder sobre ${U.areas.map(a => AREAS[a].n).join(', ')}.`, ag: [] };
    const ar = ORD.filter(a => can(a) && n.includes(norm(AREAS[a].n))), en = l => ar.length ? l.filter(o => ar.includes(o.a)) : l;
    const p = ver(B.personas).find(o => n.includes(norm(o.n)) || n.includes(norm(o.n.split(' ').slice(0, 2).join(' ')))); if (p) { const us = recP(p.id).filter(m => m.r[0] === 'A' && can(areaDe(m.r)) && !off(kg(p.id, m.r))); return { t: `**${p.n}** es ${p.pu} en ${AREAS[p.a].n}. ${p.fn}.\n\nAcceso de IA: ${off(p.id) ? 'cerrado' : 'activo'}.\n${us.length && !off(p.id) ? 'Usa estos agentes: ' + us.map(m => X[m.r].n).join(', ') + '.' : 'No tiene agentes disponibles.'}`, ag: us.map(m => m.r).filter(r => !off(r)) }; }
    const g = ag.find(o => new RegExp('\\b' + norm(o.n) + '\\b').test(n) && (norm(o.n) !== 'guia' && norm(o.n) !== 'talento' || /agente/.test(n))); if (g) { const r = X[g.reg[0]]; return { t: `**${g.n}** (${AREAS[g.a].n}) ${off(g.id) ? 'está pausado' : 'está activo'} en la versión ${g.v}. ${g.q}, dentro del proceso ${X[g.pr].n}.\n\n- Subagentes: ${g.sub.map(s => s.n).join(', ')}\n- Regla principal: ${r.c}: ${r.r}\n- Consumo jul–dic 2026: ${num(g.log.length)} ejecuciones y ${num(g.tk)} tokens`, ag: off(g.id) ? [] : [g.id] }; }
    if (/token|consum|gast/.test(n)) { const l = en(ag).slice().sort((a, b) => b.tk - a.tk).slice(0, 6); return { t: `Estos son los agentes con mayor consumo entre julio y diciembre de 2026.\n\n| Agente | Área | Ejecuciones | Tokens |\n|---|---|---|---|\n${l.map(o => `| ${o.n} | ${AREAS[o.a].n} | ${num(o.log.length)} | ${num(o.tk)} |`).join('\n')}`, ag: l.filter(o => !off(o.id)).map(o => o.id) }; }
    if (/(sin|no tien).*agente|agente.*(falta|pendiente)/.test(n)) { const l = en(ver(B.procesos)).filter(o => !o.ag); return { t: `${l.length} procesos todavía no tienen agente de IA.\n\n${l.map(o => `- ${o.n} (${AREAS[o.a].n})`).join('\n')}`, ag: [] }; }
    if (/nomina/.test(n) && can('H')) return { t: `**${X.RE08.c}**: ${X.RE08.r.toLowerCase()}. Es la regla RE08 y la aplica el agente Quincena.`, ag: off('AH4') ? [] : ['AH4'] };
    if (/regla/.test(n)) { const l = B.reglas.filter(r => en(ag).some(o => o.reg.includes(r.id))); return { t: `| Regla | Cuándo aplica | Qué exige |\n|---|---|---|\n${l.slice(0, 12).map(r => `| ${r.id} | ${r.c} | ${r.r} |`).join('\n')}`, ag: [] }; }
    if (/quien|trabaj|persona|actividad/.test(n)) { const l = en(act), m = {}; l.forEach(o => o.log.filter(r => r[1] >= '2026-12').forEach(r => { const k = m[r[2]] = m[r[2]] || {}; k[o.n] = (k[o.n] || 0) + 1; })); const f = Object.entries(m); return { t: `${plural(f.length, 'persona', 'personas')} ejecutaron agentes en diciembre de 2026.\n\n| Persona | Qué ejecutó en diciembre |\n|---|---|\n${f.map(([i, v]) => `| ${nomP(i)} | ${Object.entries(v).map(([a, c]) => `${a} (${c})`).join(', ')} |`).join('\n')}`, ag: l.filter(o => o.log.some(r => r[1] >= '2026-12')).slice(0, 8).map(o => o.id) }; }
    return { t: 'No encontré ese dato en los registros. Prueba con el nombre de una persona o de un agente, o pregunta por consumo, reglas o procesos sin agente.', ag: [] };
  }
  async function pregunta(q) {
    q = q.trim(); if (!q || S.ocupado) return; S.ocupado = true; const quien = U, r = {}; S.chat.push({ y: q }, r); pintaHilo();
    const parteR = t => { const m = t.match(/^\s*AGENTES:\s*(.*)(\n|$)/i); if (!m) return { t: /^\s*A(G|GE|GEN|GENT|GENTE|GENTES)?:?\s*$/i.test(t) ? '' : t, ag: [] }; const ag = [...new Set(m[1].match(/A[DHFOMV]\d/g) || [])].filter(i => X[i] && can(X[i].a) && !off(i)); return { t: /\n/.test(t) ? t.slice(m[0].length).trim() : '', ag }; };
    try {
      if (!sample) { await new Promise(s => setTimeout(s, 600)); Object.assign(r, local(q)); }
      else {
        const sis = `Eres el copiloto de gobierno de IA de la empresa ficticia D-TI. Hoy es ${ahora().slice(0, 10)}. Responde en español, en frases completas y breves, solo con los DATOS de abajo. El usuario es ${quien.n} y solo tiene permiso sobre: ${quien.areas.map(a => AREAS[a].n).join(', ')}. Si pide algo de otra área, di que no tiene permiso; si el dato no está, dilo sin inventarlo. Un agente pausado no se consulta. Primera línea obligatoria: "AGENTES: " y los id de los agentes que respaldan la respuesta separados por comas, o "ninguno". Después la respuesta; usa una tabla Markdown corta cuando compares personas o agentes. Los nombres de persona van completos.\n\nDATOS:\n${datosPermitidos()}`;
        const h = S.chat.slice(0, -2).filter(m => m.y || m.t).slice(-6).map(m => ({ role: m.y ? 'user' : 'assistant', content: m.y || m.t })), msgs = [...h, { role: 'user', content: q }]; while (msgs[0].role !== 'user') msgs.shift(); msgs[0] = { role: 'user', content: sis + '\n\nPREGUNTA:\n' + msgs[0].content };
        const o = await sample(msgs, { cache: false, onText: v => { if (U !== quien) return; Object.assign(r, parteR(v.text)); pintaHilo(); } }); Object.assign(r, parteR(o.text));
      }
    } catch (e) { if (e && e.code === 'not_granted') sample = null; const l = local(q); r.t = (e && e.code === 'rate_limited' ? 'El asistente está ocupado; esto sale directo de los registros.\n\n' : '') + l.t; r.ag = l.ag; }
    if (!r.t) Object.assign(r, local(q)); S.ocupado = false; medir('pregunta', 'copiloto', r.ag.length ? 'Respondió con agentes' : 'Respondió sin agentes'); if (U === quien) pintaHilo();
  }

  /* interacción */
  document.addEventListener('click', e => {
    const enl = e.target.closest('a[href^="#"]'); if (enl) { const r = $('#res'); if (r) { r.innerHTML = ''; $('#q').value = ''; $('#q').blur(); } $('#app').classList.remove('abierto'); if (enl.getAttribute('href') === location.hash) pinta(); return; }
    const b = e.target.closest('[data-act]'); if (!b) { if (!e.target.closest('.busca') && $('#res')) $('#res').innerHTML = ''; return; } const d = b.dataset;
    switch (d.act) {
      case 'perfil': $('#usuario').value = d.u; document.querySelectorAll('.perfiles button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#clave').focus(); break;
      case 'sale': sale(); break; case 'menu': $('#app').classList.toggle('abierto'); break;
      case 'area': { const a = d.a || null; if (a && !can(a)) return; const enMapa = parte()[0] === 'empresa' || ['proceso', 'herramienta'].includes(parte()[0]); S.area = U.edita ? a : S.area === a ? null : a; $('#app').classList.remove('abierto'); if (enMapa) { if (parte()[0] !== 'empresa') { history.replaceState(null, '', '#empresa'); ultima = 'empresa'; } enfocaArea(S.area); } else if (['persona', 'agente', 'artefacto', 'copiloto'].includes(parte()[0])) location.hash = '#' + (sec() === 'copiloto' ? 'empresa' : sec()); else pinta(true); break; }
      case 'filtro': S[d.k] = d.v; pinta(true); break; case 'tab': S.tab[d.id] = d.t; pinta(true); break; case 'mas': S.more[d.k] = +d.n; pinta(true); break;
      case 'cambia': cambia(d.id, !off(d.id)); break; case 'zoom': mapa.zoom(+d.f); break; case 'centra': flota(''); mapa.elige(null); enfocaArea(null); break;
      case 'cierra': if (parte()[0] === 'empresa') { $('#capa').innerHTML = ''; } else location.hash = '#empresa'; if (mapa) { mapa.elige(null); mapa.enfoca(S.area); } break;
      case 'sug': pregunta(b.textContent); break;
      case 'copia': (navigator.clipboard ? navigator.clipboard.writeText($('#ctx').textContent) : Promise.reject()).then(() => avisa('Contexto copiado.'), () => { getSelection().selectAllChildren($('#ctx')); avisa('Texto seleccionado. Cópialo con el teclado.'); }); break;
    }
  });
  document.addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'f-acceso') entra($('#usuario').value, $('#clave').value); if (e.target.id === 'f-chat') { const t = $('#preg'), v = t.value; if (!S.ocupado) { t.value = ''; pregunta(v); } } });
  document.addEventListener('input', e => { if (e.target.id === 'q') busca(e.target.value); if (e.target.id === 'preg') { e.target.style.height = 'auto'; e.target.style.height = e.target.scrollHeight + 'px'; } });
  document.addEventListener('keydown', e => { if (e.target.id === 'preg' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('#f-chat').requestSubmit(); } if (e.key === 'Escape' && U) { if ($('#res')) $('#res').innerHTML = ''; $('#app').classList.remove('abierto'); const c = $('.panel .cerrar'); if (c) c.click(); else if (mapa) toca(null); } if (e.key === 'Enter' && e.target.id === 'q') { const a = $('#res a'); if (a) a.click(); } });
  addEventListener('hashchange', () => { $('#aviso').replaceChildren(); pinta(); });

  carga().then(() => { let u = null; try { u = sessionStorage.getItem('dti-u'); } catch (_) { } if (u && USUARIOS[u]) { U = USUARIOS[u]; medir('entrada', 'entrada', 'Sesión recuperada', U.n); marco(); pinta(); } else entrada(); conecta(); }).catch(() => { app.innerHTML = '<p class="cargando">No se pudieron cargar los datos. Recarga la página para intentarlo de nuevo.</p>'; });
})();
