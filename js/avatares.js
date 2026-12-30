/* Retratos ilustrados de los 42 colaboradores ficticios. No representan a personas reales. */
(function () {
  const PIEL = [
    ['#f6d3b8', '#e4b394', '#c98a70'], ['#eec1a0', '#d9a07d', '#b97a5e'], ['#dda67f', '#c58a63', '#a0674a'],
    ['#c58d66', '#aa7350', '#87563b'], ['#a56f4b', '#8b5a3a', '#6a4129'], ['#845438', '#6c4229', '#4f2e1c']
  ];
  const PELO = { negro: ['#1f1b1d', '#38323a'], castano: ['#3f2a20', '#5d4133'], cafe: ['#5e3d29', '#80583d'], miel: ['#8c6239', '#b08350'], rubio: ['#b98f52', '#d6b277'], rojo: ['#7d3a22', '#a4532f'], gris: ['#7d8087', '#a3a6ad'], cano: ['#b9bcc2', '#d9dbdf'] };
  // piel, peinado, pelo, ropa, color de ropa, lentes, barba, aretes
  const T = {
    'DIR-01': [1, 'bob', 'gris', 'saco', '#232936', 0, 0, 1], 'DIR-02': [2, 'lado', 'negro', 'saco', '#39455c', 1, 2, 0],
    'DIR-03': [0, 'largo', 'cafe', 'blusa', '#8fa3bd', 0, 0, 0], 'DIR-04': [3, 'corto', 'negro', 'camisa', '#d6e2f0', 0, 1, 0],
    'DIR-05': [2, 'chongo', 'negro', 'saco', '#5b3a4a', 1, 0, 1], 'DIR-06': [1, 'copete', 'castano', 'sueter', '#4d5a4f', 1, 0, 0],
    'DIR-07': [4, 'rizoL', 'negro', 'blusa', '#e0c9a6', 0, 0, 1],
    'CH-01': [1, 'atras', 'gris', 'saco', '#2b3a55', 1, 2, 0], 'CH-02': [3, 'largo', 'negro', 'saco', '#8d3f55', 0, 0, 1],
    'CH-03': [2, 'rizo', 'castano', 'camisa', '#f2f4f7', 0, 1, 0], 'CH-04': [0, 'fleco', 'castano', 'sueter', '#c78a93', 1, 0, 0],
    'CH-05': [3, 'lado', 'negro', 'saco', '#454a55', 0, 0, 0], 'CH-06': [1, 'cola', 'cafe', 'blusa', '#6f8f86', 0, 0, 1],
    'CH-07': [4, 'rapado', 'negro', 'sueter', '#3d5a80', 0, 1, 0],
    'FIN-01': [0, 'ondaL', 'rubio', 'saco', '#26334a', 0, 0, 1], 'FIN-02': [2, 'calvo', 'negro', 'saco', '#4a4038', 1, 2, 0],
    'FIN-03': [2, 'bob', 'castano', 'blusa', '#b8794a', 1, 0, 0], 'FIN-04': [1, 'corto', 'cano', 'camisa', '#cfdcec', 1, 0, 0],
    'FIN-05': [4, 'largo', 'negro', 'saco', '#7a4a2c', 0, 0, 0], 'FIN-06': [3, 'copete', 'negro', 'camisa', '#eef0f4', 0, 0, 0],
    'FIN-07': [0, 'chongo', 'rojo', 'sueter', '#56707d', 0, 0, 1],
    'OPE-01': [3, 'corto', 'gris', 'camisa', '#dfe8f3', 0, 2, 0], 'OPE-02': [4, 'fleco', 'negro', 'saco', '#2f6d61', 0, 0, 1],
    'OPE-03': [1, 'rizo', 'negro', 'sueter', '#c49a45', 1, 0, 0], 'OPE-04': [2, 'ondaL', 'negro', 'blusa', '#93b8ae', 0, 0, 0],
    'OPE-05': [5, 'rapado', 'negro', 'saco', '#354f4a', 0, 2, 0], 'OPE-06': [1, 'largo', 'miel', 'sueter', '#7d8fb0', 1, 0, 0],
    'OPE-07': [2, 'medio', 'castano', 'camisa', '#aebfae', 0, 1, 0],
    'MKT-01': [2, 'pixie', 'cano', 'saco', '#5e3f78', 0, 0, 1], 'MKT-02': [1, 'medio', 'negro', 'sueter', '#2d2d35', 1, 1, 0],
    'MKT-03': [0, 'rizoL', 'rojo', 'blusa', '#5c7fa3', 0, 0, 0], 'MKT-04': [3, 'copete', 'castano', 'sueter', '#a05a4c', 0, 2, 0],
    'MKT-05': [3, 'cola', 'negro', 'saco', '#b56a86', 1, 0, 0], 'MKT-06': [0, 'lado', 'rubio', 'camisa', '#c9d6e6', 0, 0, 0],
    'MKT-07': [5, 'rizoL', 'negro', 'blusa', '#d9a441', 1, 0, 1],
    'VEN-01': [2, 'atras', 'negro', 'saco', '#1f3b57', 0, 0, 0], 'VEN-02': [1, 'ondaL', 'negro', 'saco', '#39728f', 0, 0, 0],
    'VEN-03': [4, 'corto', 'negro', 'camisa', '#f0f2f5', 1, 0, 0], 'VEN-04': [2, 'pixie', 'cafe', 'blusa', '#e3b9a9', 0, 0, 1],
    'VEN-05': [0, 'atras', 'cano', 'saco', '#59616e', 0, 0, 0], 'VEN-06': [0, 'fleco', 'negro', 'blusa', '#4a6a93', 0, 0, 1],
    'VEN-07': [1, 'rizo', 'miel', 'sueter', '#5f7c6d', 0, 2, 0]
  };
  const CARA = 'M34 40C34 27 41 22.5 50 22.5S66 27 66 40C66 52 59 63.5 50 63.5S34 52 34 40Z';

  function atras(e, c, g) { // cabello por detrás del cuello
    const f = `fill="url(#${g})"`;
    switch (e) {
      case 'largo': return `<path ${f} d="M50 16C34 16 29 27 29.500 42C30 56 27 70 25 80L41 84H59L75 80C73 70 70 56 70.500 42C71 27 66 16 50 16Z"/>`;
      case 'ondaL': return `<path ${f} d="M50 15.500C33 15.500 28 27 29 39C29.500 47 24 51 26 59C27 65 23 69 25.500 77C31 84 40 82 42 76H58C60 82 69 84 74.500 77C77 69 73 65 74 59C76 51 70.500 47 71 39C72 27 67 15.500 50 15.500Z"/>`;
      case 'bob': return `<path ${f} d="M50 16C33 16 29 28 29.500 41C30 50 28.500 58 29.500 63C35 67 40 65 42 62H58C60 65 65 67 70.500 63C71.500 58 70 50 70.500 41C71 28 67 16 50 16Z"/>`;
      case 'fleco': return `<path ${f} d="M50 15.500C33 15.500 29 28 29 42C29 56 28.500 64 29 72C34 76 39 74 41 70H59C61 74 66 76 71 72C71.500 64 71 56 71 42C71 28 67 15.500 50 15.500Z"/>`;
      case 'cola': return `<path ${f} d="M61 22C74 20 79 33 76.500 46C75 56 79 62 75 71C71 66 68 60 69 50Z"/><path ${f} d="M50 16.500C36 16.500 31.500 27 32 40H68C68.500 27 64 16.500 50 16.500Z"/>`;
      case 'chongo': return `<circle ${f} cx="50" cy="13.500" r="8.500"/><path ${f} d="M50 17C36 17 31.500 27 32.500 42H67.500C68.500 27 64 17 50 17Z"/>`;
      case 'rizoL': return `<g ${f}>${[[33, 27, 9], [42, 20, 9], [52, 18, 9.5], [61, 22, 9], [68, 30, 8.5], [28.5, 37, 8.5], [71.5, 40, 8.5], [27, 48, 8.500], [73, 51, 8.500], [29, 58, 8], [71, 61, 8], [33, 66, 6.500], [67, 67, 6]].map(a => `<circle cx="${a[0]}" cy="${a[1]}" r="${a[2]}"/>`).join('')}<path d="M32 26H68V60H32Z"/></g>`;
      default: return '';
    }
  }
  function frente(e, g, c) {
    const f = `fill="url(#${g})"`;
    switch (e) {
      case 'largo': return `<path ${f} d="M33 43C32 27 38 18.500 50 18.500S68 27 67 43C65.500 34 60 28.500 51 24.500C45 28.500 35.500 32 33 43Z"/>`;
      case 'ondaL': return `<path ${f} d="M32.500 45C31 28 38 18 50 18S69 28 67.500 45C66 37 64 32 56 25C52 32 36 31 32.500 45Z"/>`;
      case 'bob': return `<path ${f} d="M32.500 47C31 27 38 18 50 18S69 27 67.500 47C66.500 37 64 32 60 27C52 31 38 30 32.500 47Z"/>`;
      case 'fleco': return `<path ${f} d="M32.500 48C31 27 38 17.500 50 17.500S69 27 67.500 48C67 42 66 38 64 35.500C55 38 45 38 36 35.500C34 38 33 42 32.500 48Z"/>`;
      case 'cola': return `<path ${f} d="M33.500 40C33 26 40 18.500 50 18.500S67 26 66.500 40C64 31 58 26.500 50 26.500S36 31 33.500 40Z"/>`;
      case 'chongo': return `<path ${f} d="M33.500 41C33 26 40 18.500 50 18.500S67 26 66.500 41C64 32 59 28 50 25.500C41 28 36 32 33.500 41Z"/>`;
      case 'rizoL': return `<g ${f}><circle cx="38" cy="27" r="6"/><circle cx="46" cy="23.500" r="6"/><circle cx="55" cy="23.500" r="6"/><circle cx="62.500" cy="28" r="5.500"/></g>`;
      case 'pixie': return `<path ${f} d="M33 44C28 27 37 15.500 51 15.500C65 15.500 71 27 67 44C66 39 65.500 35 63 31C55 33 44 31 40 27C38 32 34.500 36 33 44Z"/>`;
      case 'corto': return `<path ${f} d="M33.500 40C31.500 25 39 17.500 50 17.500S68.500 25 66.500 40C65.500 35 65 32 62.500 29C54 27.500 46 27.500 37.500 29C35 32 34.500 35 33.500 40Z"/>`;
      case 'lado': return `<path ${f} d="M33.500 41C30 25 39 16 51 16C64 16 70 26 66.500 41C65.500 35 64.500 32 62 29.500C54 31 45 29 41 25.500C40 30 35 33 33.500 41Z"/>`;
      case 'copete': return `<path ${f} d="M33.500 41C31 30 33 22 38 19C44 11 62 12 65.500 21C69 27 68 35 66.500 41C65.500 34 64 30 61 27C53 29 45 28 39 27C35.500 31 34.500 35 33.500 41Z"/>`;
      case 'atras': return `<path ${f} d="M33.500 40C31 24 40 16.500 50 16.500S69 24 66.500 40C65.500 32 62 25.500 50 25S34.500 32 33.500 40Z"/>`;
      case 'rizo': return `<g ${f}>${[[35, 31, 5], [37, 24.500, 5.500], [43, 20, 6], [50, 18.500, 6], [57, 20, 6], [63, 24.500, 5.500], [65.500, 31, 4.500], [45, 25, 5], [55, 25, 5]].map(a => `<circle cx="${a[0]}" cy="${a[1]}" r="${a[2]}"/>`).join('')}</g>`;
      case 'medio': return `<path ${f} d="M32 53C28 28 36 16 50 16S72 28 68 53C67 47 67 38 62.500 31C56 27 52 27 50 23.500C48 27 43 28 37.500 31C33 38 33 47 32 53Z"/>`;
      case 'rapado': return `<path ${f} opacity=".86" d="M33.700 38C33 26 40 20 50 20S67 26 66.300 38C65 32 62 28 50 27.500S35 32 33.700 38Z"/>`;
      case 'calvo': return `<path ${f} opacity=".55" d="M33.300 43C32.500 38 33 34 34.500 31C35.500 34 35 38 34.800 42ZM66.700 43C67.500 38 67 34 65.500 31C64.500 34 65 38 65.200 42Z"/>`;
    }
    return '';
  }
  function ropa(t, c, s) {
    const base = 'M12 101C12 84 22 78.500 38 74.500C42 80 58 80 62 74.500C78 78.500 88 84 88 101Z';
    if (t === 'saco') return `<path fill="#f3f4f6" d="M37 74L50 90L63 74L66 101H34Z"/><path fill="#fff" d="M39.500 72L50 85L43 90L36 76ZM60.500 72L50 85L57 90L64 76Z"/><path fill="${c}" d="M12 101C12 84 22 79 37 74.500L48.500 101ZM88 101C88 84 78 79 63 74.500L51.500 101Z"/><path fill="#000" opacity=".18" d="M37 74.500L31 84L37 87L48.500 101ZM63 74.500L69 84L63 87L51.500 101Z"/>`;
    if (t === 'camisa') return `<path fill="${c}" d="${base}"/><path fill="#fff" opacity=".65" d="M39 72L50 84L42.500 90L35 77ZM61 72L50 84L57.500 90L65 77Z"/><path stroke="#000" stroke-opacity=".12" d="M50 85V101"/>`;
    if (t === 'blusa') return `<path fill="${c}" d="${base}"/><path fill="${s[0]}" d="M38.500 74C42 88 58 88 61.500 74L57 70H43Z"/><path fill="${s[1]}" opacity=".5" d="M42.500 72C45 78 55 78 57.500 72Z"/>`;
    return `<path fill="${c}" d="${base}"/><path fill="none" stroke="#000" stroke-opacity=".16" stroke-width="3" d="M37.500 75C42 83 58 83 62.500 75"/>`;
  }
  const cache = {};
  function svg(id, gris) {
    const k = id + (gris ? 'g' : ''); if (cache[k]) return cache[k];
    const t = T[id]; if (!t) return '';
    const [p, e, h, r, rc, len, bar, ar] = t, s = PIEL[p], H = PELO[h], u = 'a' + k.replace('-', '');
    const oj = e === 'calvo' ? PELO.negro[0] : (h === 'cano' || h === 'gris' ? '#5d6068' : H[0]);
    const largo = ar || ['largo', 'ondaL', 'bob', 'fleco', 'cola', 'chongo', 'rizoL', 'pixie'].includes(e);
    const barba = bar ? `<path fill="${H[0]}" opacity="${bar === 1 ? .28 : .9}" d="M34.500 44C35 57 41 65.500 50 65.500S65 57 65.500 44C64 50 61 52 57 51.500C53 50 47 50 43 51.500C39 52 36 50 34.500 44ZM44.500 55.300C48 53.600 52 53.600 55.500 55.300C54 59 46 59 44.500 55.300Z" fill-rule="evenodd"/>` : '';
    const out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="160" height="160"><defs><linearGradient id="${u}b" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e6e8eb"/><stop offset="1" stop-color="#c3c8ce"/></linearGradient><linearGradient id="${u}s" x1="0" y1="0" x2="1" y2=".5"><stop offset=".35" stop-color="${s[0]}"/><stop offset="1" stop-color="${s[1]}"/></linearGradient><linearGradient id="${u}h" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${H[1]}"/><stop offset=".6" stop-color="${H[0]}"/></linearGradient>${gris ? `<filter id="${u}f"><feColorMatrix type="matrix" values=".2 .4 .1 0 .22 .2 .42 .1 0 .24 .2 .44 .12 0 .28 0 0 0 1 0"/></filter>` : ''}</defs><g${gris ? ` filter="url(#${u}f)"` : ''}><rect width="100" height="100" fill="url(#${u}b)"/>${atras(e, H, u + 'h')}<path fill="${s[1]}" d="M42 56H58V73C58 81 42 81 42 73Z"/><path fill="${s[2]}" opacity=".35" d="M42 62C46 67 54 67 58 62V66C54 71 46 71 42 66Z"/>${ropa(r, rc, s)}<ellipse cx="33.800" cy="44.500" rx="2.800" ry="4.600" fill="${s[1]}"/><ellipse cx="66.200" cy="44.500" rx="2.800" ry="4.600" fill="${s[1]}"/><path fill="url(#${u}s)" d="${CARA}"/>${barba}<g fill="#fff"><ellipse cx="43.300" cy="43.200" rx="2.900" ry="1.900"/><ellipse cx="56.700" cy="43.200" rx="2.900" ry="1.900"/></g><g fill="#2c211d"><circle cx="43.500" cy="43.200" r="1.650"/><circle cx="56.500" cy="43.200" r="1.650"/></g><g fill="none" stroke-linecap="round"><path stroke="#2c211d" stroke-width="${largo ? 1.1 : .7}" d="M40 42.600C41.500 40.700 45 40.700 46.400 42.500M53.600 42.500C55 40.700 58.500 40.700 60 42.600"/><path stroke="${oj}" stroke-width="${largo ? 1.2 : 1.900}" d="M39 38.300C41.300 36.500 44.500 36.500 46.800 37.800M53.200 37.800C55.500 36.500 58.700 36.500 61 38.300"/><path stroke="${s[2]}" stroke-width="1" opacity=".7" d="M50.300 43.500C51.200 47 52.300 49 50.500 50.200C49.500 50.700 48.600 50.500 47.900 50"/></g>${largo ? '<path fill="#b9505a" d="M44.500 54.800C47 53.700 48.700 53.900 50 54.300C51.300 53.900 53 53.700 55.500 54.800C53.500 58.800 46.500 58.800 44.500 54.800Z"/><path fill="#fff" d="M46 55.200C48.500 55.700 51.500 55.700 54 55.200C52.500 56.900 47.500 56.900 46 55.200Z"/>' : `<path fill="#8f4a42" d="M44.500 54.900C48 55.700 52 55.700 55.500 54.900C53.800 58.600 46.200 58.600 44.500 54.900Z"/><path fill="#fff" d="M45.800 55.300C48.500 55.900 51.500 55.900 54.200 55.300C52.500 56.900 47.500 56.900 45.800 55.300Z"/>`}<g fill="#d9756a" opacity=".16"><circle cx="39.500" cy="50" r="3.600"/><circle cx="60.500" cy="50" r="3.600"/></g>${frente(e, u + 'h')}${len ? '<g fill="#fff" fill-opacity=".14" stroke="#23262d" stroke-width="1.200"><rect x="37.800" y="39.300" width="10.600" height="8.200" rx="3.200"/><rect x="51.600" y="39.300" width="10.600" height="8.200" rx="3.200"/><path fill="none" d="M48.400 42.500C49.400 41.700 50.600 41.700 51.600 42.500M37.800 42L34 41M62.200 42L66 41"/></g>' : ''}${ar ? '<g fill="#e3c16f"><circle cx="33.500" cy="50.300" r="1.300"/><circle cx="66.500" cy="50.300" r="1.300"/></g>' : ''}</g></svg>`;
    return (cache[k] = out);
  }
  const uri = {};
  window.Avatar = { svg, ids: Object.keys(T), uri(id, gris) { const k = id + (gris ? 'g' : ''); return uri[k] || (uri[k] = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg(id, gris))); } };
})();
