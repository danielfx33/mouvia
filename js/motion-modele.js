/* Mouvia · film modèle « Le déclic » (01/01/2027).
   Une seule règle : tout dépend du temps T. peindre(c, T) donne toujours la même image, dans l'aperçu comme dans le fichier.
   Le client change les mots, la couleur, le logo, le dessin et la voix. Le mouvement ne se touche pas.
   MVM.film(fiche, format, voix) → { W, H, dur, peindre, sons, phrases }. format : 'portrait' ou 'paysage'. */
const MVM = (() => {
/* ---------- temps et courbes (celles du film de l'accueil) ---------- */
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, pr = (t, a, d) => cl((t - a) / d);
const oQ = x => 1 - (1 - x) ** 4, oC = x => 1 - (1 - x) ** 3, iC = x => x ** 3, io = x => x < .5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2, ioC = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
const res = (x, z = .62, w = 14) => { if (x <= 0) return 0; if (x > 3) return 1; const d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * x) * (Math.cos(d * x) + z / Math.sqrt(1 - z * z) * Math.sin(d * x)); };
const zg = (a, b, k) => Math.exp(mix(Math.log(a), Math.log(b), k)), bosse = (t, a, d = .09) => Math.max(0, 1 - Math.abs(t - a) / d);
const B = 60 / 122; /* un temps de la musique */
const hasard = g => () => { g = (g * 16807) % 2147483647; return g / 2147483647; };

/* ---------- une seule palette, tirée de la couleur du client (OKLCH) ---------- */
const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, gam = v => v <= .0031308 ? 12.92 * v : 1.055 * Math.max(v, 0) ** (1 / 2.4) - .055;
const versLch = h => { const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255)), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b); const A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, Z = .0259040371 * l + .7827717662 * m - .808675766 * s; return [.2104542553 * l + .793617785 * m - .0040720468 * s, Math.hypot(A, Z), Math.atan2(Z, A)]; };
const versRvb = (L, C, H) => { const a = C * Math.cos(H), b = C * Math.sin(H), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]; };
const versHex = (L, C, H) => { let v; for (let k = 0; k < 24; k++) { v = versRvb(L, C, H); if (v.every(x => x > -.002 && x < 1.002)) break; C *= .93; } return '#' + v.map(x => Math.round(cl(gam(x)) * 255).toString(16).padStart(2, '0')).join(''); };
const VIO = versLch('#5E5CE6');
function palette(accent) {
  let [L, C, H] = versLch(/^#[0-9a-f]{6}$/i.test(accent || '') ? accent : '#5E5CE6'); const neutre = C < .035; if (neutre) C = Math.min(C, .012);
  const dL = cl(L, .44, .6) - VIO[0], q = C / VIO[1], T = new Map();
  /* toutes les couleurs du modèle sont écrites en violet : chaque violet devient la même nuance de la couleur du client */
  const teinte = h => { if (T.has(h)) return T.get(h); const [l, c, a] = versLch(h), deg = (a * 180 / Math.PI + 360) % 360; const out = c > .008 && deg > 262 && deg < 312 ? versHex(cl(l + dL * (c / VIO[1]), 0, .995), c * q, H) : h; T.set(h, out); return out; };
  const V = { V0: '#C9C1FF', V1: '#8F7BFF', V2: '#5E5CE6', V3: '#3F37C9', V4: '#241C7A', encre: '#17151F', gris: '#8E8AA3', pale: '#F1EFFF', voile: '#E3DEFF', haut: '#E4E2EC', bas: '#FBFAFF' };
  return { ...Object.fromEntries(Object.entries(V).map(([k, h]) => [k, teinte(h)])), teinte };
}
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), melange = (a, b, k) => { const A = hx(a), Z = hx(b); return `rgb(${A.map((v, i) => Math.round(mix(v, Z[i], cl(k)))).join()})`; };
const voile = (h, a) => `rgba(${hx(h).join()},${a})`;

/* ---------- texte : chaque lettre a sa place et naît seule ---------- */
const FAM = '"Mouvia Titre", Inter, system-ui, sans-serif', jauge = document.createElement('canvas').getContext('2d');
const lettres = s => typeof Intl !== 'undefined' && Intl.Segmenter ? [...new Intl.Segmenter('fr', { granularity: 'grapheme' }).segment(s)].map(x => x.segment) : [...s];
const coller = s => String(s).replace(/'/g, '’').replace(/\s+([?!:;»])/g, '\u00a0$1').replace(/\s*\n\s*/g, ' ').trim();
/* « Et si tu changeais *tout* ? » : le passage entre étoiles prend la couleur. Sans étoiles : les derniers mots. */
function accent(s) {
  s = coller(s); if ((s.match(/\*/g) || []).length === 2) return s; s = s.replace(/\*/g, ''); const m = s.split(' '); if (m.length < 2) return `*${s}*`;
  const petit = /^(de|du|des|le|la|les|un|une|ton|ta|tes|votre|vos|mon|ma|mes|à|au|aux|en|et|ce|ça|ne|pas|se|te|que|qui|pour|sur|dans|est|c’est|il|tu|on)$/i; let k = m.length - 1; while (k > 1 && petit.test(m[k - 1]) && m.length - k < 3) k--;
  return m.slice(0, k).join(' ') + ' *' + m.slice(k).join(' ') + '*';
}
function texte(src, { s = 120, w = 1e5, lignes = 1, al = 'c', g = 600, gv = 700, ls = -.04, enc, lh = 1.04, mini = 30 } = {}) {
  let v = false; const mots = coller(src).split(' ').filter(Boolean).map(m => { const L = []; for (const c of lettres(m)) c === '*' ? v = !v : L.push({ c, v }); return L; }).filter(m => m.length);
  const poids = m => m[0].v ? gv : g, large = (m, s) => { jauge.font = `${poids(m)} ${s}px ${FAM}`; let t = ''; m.forEach((l, i) => { t += l.c; l.w = jauge.measureText(l.c).width; l.x = jauge.measureText(t).width - l.w + i * ls * s; }); return jauge.measureText(t).width + m.length * ls * s; };
  const couper = s => { const W = mots.map(m => large(m, s)), e = s * .275, tout = (a, b) => W.slice(a, b).reduce((x, y) => x + y, 0) + e * (b - a - 1), n = mots.length;
    if (tout(0, n) <= w || n < 2) return { W, e, r: [[0, n]], m: tout(0, n) };
    if (lignes > 1) { let best = null; for (let i = 1; i < n; i++) { const m = Math.max(tout(0, i), tout(i, n)); if (!best || m < best.m) best = { W, e, r: [[0, i], [i, n]], m }; } if (best.m <= w || lignes < 3 || n < 3) return best; best = null; for (let i = 1; i < n - 1; i++) for (let j = i + 1; j < n; j++) { const m = Math.max(tout(0, i), tout(i, j), tout(j, n)); if (!best || m < best.m) best = { W, e, r: [[0, i], [i, j], [j, n]], m }; } return best; }
    return { W, e, r: [[0, n]], m: tout(0, n) }; };
  let q = couper(s); while (q.m > w && s > mini) { s -= 2; q = couper(s); }
  const L = [], nv = mots.flat().filter(l => l.v).length; let iv = 0; const H = s * lh;
  q.r.forEach(([a, b], j) => { let x = 0; const lg = q.W.slice(a, b).reduce((x, y) => x + y, 0) + q.e * (b - a - 1), x0 = al === 'c' ? -lg / 2 : 0; for (let i = a; i < b; i++) { mots[i].forEach((l, n) => L.push({ c: l.c, v: l.v, k: l.v ? (nv > 1 ? iv++ / (nv - 1) : .5) : 0, mot: i, n, x: x0 + x + l.x + l.w / 2, y: (j - (q.r.length - 1) / 2) * H + s * .34, f: `${poids(mots[i])} ${s}px ${FAM}` })); x += q.W[i] + q.e; } });
  return { L, s, w: q.m, h: H * q.r.length, nl: q.r.length, mots: mots.length, enc, al };
}
const naissance = (n, pas) => (l, i) => n + i * pas;
/* t0 : naissance. t1 : départ. quand(mot) : l'instant où la voix dit ce mot. vers : [x, y, t, d] = toutes les lettres filent vers un point. */
function ecrire(c, P, o, T, x, y, { k = 1, op = 1, t0 = -9, pas = .026, t1 = 1e9, pas1 = .009, dir = -1, quand, rw = 15, rz = .6, dy = .5, vers, rot = 0, col, net } = {}) {
  if (op <= 0 || T < (quand ? quand(0) - .1 : t0)) return; c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(k, k); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const base = c.globalAlpha * op; let f = '';
  o.L.forEach((l, i) => {
    const u = T - (quand ? quand(l.mot) + l.n * pas * .8 : t0 + i * pas); if (u <= 0) return; let q = net ? 1 : res(u, rz, rw), e = .25 + .75 * q, a = pr(u, 0, .09), X = l.x, Y = l.y + (1 - q) * dy * o.s;
    const v = pr(T, t1 + i * pas1, .2); if (v >= 1) return; if (v > 0) { Y += dir * iC(v) * .7 * o.s; e *= 1 - .5 * iC(v); a *= 1 - v; }
    if (vers) { const h = iC(pr(T, vers[2] + (i % 5) * .014, vers[3])); if (h >= 1) return; X = mix(X, (vers[0] - x) / k, h); Y = mix(Y, (vers[1] - y) / k, h) - Math.sin(h * Math.PI) * 60; e *= 1 - .8 * h; }
    if (l.f !== f) c.font = f = l.f; c.globalAlpha = base * a; c.fillStyle = l.v ? (l.k < .5 ? melange(P.V1, P.V2, l.k * 2) : melange(P.V2, P.V3, l.k * 2 - 1)) : col || (net ? o.enc || P.encre : melange(P.V1, o.enc || P.encre, pr(u, .1, .28)));
    if (e > .995 && e < 1.005) c.fillText(l.c, X, Y); else { c.save(); c.translate(X, Y - o.s * .34); c.scale(e, e); c.fillText(l.c, 0, o.s * .34); c.restore(); }
  }); c.restore();
}

/* ---------- formes ---------- */
const rect = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); };
const pave = (c, x, y, w, h, r, f) => { c.fillStyle = f; rect(c, x, y, w, h, r); c.fill(); };
const rond = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fill(); };
/* ombres calculées une fois puis réutilisées : c'est ce qui rend la fabrication rapide */
function ombreur(P) {
  const M = new Map(), E = .2, m = 170;
  return (c, x, y, w, h, r, f = 1) => { if (w < 4 || h < 4) return; const a = Math.max(60, Math.round(w / 60) * 60), b = Math.max(60, Math.round(h / 60) * 60), q = Math.round(Math.min(r, a / 2, b / 2) / 12) * 12, cle = a + '/' + b + '/' + q; let o = M.get(cle);
    if (!o) { o = document.createElement('canvas'); o.width = (a + 2 * m) * E; o.height = (b + 2 * m) * E; const d = o.getContext('2d'); d.scale(E, E); const trait = (fl, oy, al, ret) => { d.save(); d.shadowColor = voile(P.V4, al); d.shadowBlur = fl * E; d.shadowOffsetX = 5000 * E; d.shadowOffsetY = oy * E; d.fillStyle = '#000'; rect(d, m + ret - 5000, m + ret, a - 2 * ret, b - 2 * ret, Math.max(2, q - ret)); d.fill(); d.restore(); }; trait(96, 54, .34, Math.min(34, a * .14, b * .14)); trait(22, 8, .1, 0); M.set(cle, o); }
    const ga = c.globalAlpha, kx = w / a, ky = h / b; c.globalAlpha = ga * f; c.drawImage(o, x - m * kx, y - m * ky, (a + 2 * m) * kx, (b + 2 * m) * ky); c.globalAlpha = ga; };
}
const fleche = new Path2D('M4 2.500 L4 27 L10.300 21.400 L14.600 31 L19.600 28.800 L15.400 19.500 L23.800 19.100 Z');
function souris(c, P, T, pts, clics, ech = 3) {
  if (T < pts[0][0] || T > pts.at(-1)[0]) return; let i = pts.findLastIndex(p => T >= p[0]); i = Math.min(i, pts.length - 2); const [a, xa, ya] = pts[i], [b, xb, yb] = pts[i + 1], k = ioC(pr(T, a, b - a)), d = Math.hypot(xb - xa, yb - ya);
  const x = mix(xa, xb, k) + Math.sin(k * Math.PI) * d * .05, y = mix(ya, yb, k) - Math.sin(k * Math.PI) * d * .09, app = clics.reduce((s, q) => Math.max(s, bosse(T, q)), 0);
  clics.forEach(q => { const v = pr(T, q, .5); if (v > 0 && v < 1) { c.save(); c.globalAlpha *= .9 * (1 - v * v); c.strokeStyle = P.V1; c.lineWidth = 7 * (1 - v) + 1; c.beginPath(); c.arc(x, y, 12 + 92 * oC(v), 0, 7); c.stroke(); c.restore(); } });
  c.save(); c.translate(x, y); c.scale(ech * (1 - .16 * app), ech * (1 - .16 * app)); c.save(); c.translate(1.5, 4); c.globalAlpha *= .2; c.fillStyle = P.V4; c.fill(fleche); c.restore(); c.fillStyle = P.encre; c.strokeStyle = '#fff'; c.lineWidth = 3.4; c.lineJoin = 'round'; c.stroke(fleche); c.fill(fleche); c.restore();
}
/* dessins vectoriels : chaque violet prend la nuance du client, puis le dessin devient une image nette */
const teindre = (svg, P) => svg.replace(/#[0-9a-f]{6}\b/gi, h => P.teinte(h.toUpperCase()));
const image = (svg, w, h) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(i, 0, 0, w, h); ok(c); }; i.onerror = () => no(Error('dessin')); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });

/* ---------- le film ---------- */
/* fiche : { nom, url, c1, logo, cta, accroche, promesse, saisie, entree, gestes[3] = {dit, puce}, resultat, retours[5] = {qui, quoi}, echos[], fin, dessin: 'photo' | 'page', vente }
   voix : null (temps estimés) ou les mots minutés du serveur [{ w, t, f }] */
const ORDRE = f => [f.accroche, f.promesse, f.entree, ...f.gestes.map(g => g.dit), f.resultat, f.fin].map(x => coller(x).replace(/\*/g, ''));
const enMots = s => coller(s).replace(/\*/g, '').split(' ').filter(Boolean);
function caler(phrases, mots) {
  const N = phrases.map(enMots), total = N.reduce((a, b) => a + b.length, 0);
  if (!mots || mots.length !== total) return { vrai: false, P: N.map(m => { let t = 0; const q = m.map(w => { const d = .13 + .052 * w.length + (/[.,?!]$/.test(w) ? .12 : 0), o = { t, f: t + d }; t += d; return o; }); return { a: 0, dur: t, q }; }) };
  let i = 0; return { vrai: true, P: N.map(m => { const g = mots.slice(i, i += m.length), a = g[0].t, z = g.at(-1).f; return { a, z, dur: z - a, q: g.map(x => ({ t: x.t - a, f: x.f - a })) }; }) };
}
async function film(f, format = 'portrait', voix = null) {
  const haut = format !== 'paysage', W = haut ? 1080 : 1920, H = haut ? 1920 : 1080, P = palette(f.c1), phrases = ORDRE(f), { vrai, P: V } = caler(phrases, voix), ombre = ombreur(P);
  if (document.fonts) await Promise.all([500, 600, 700].map(g => document.fonts.load(`${g} 90px "Mouvia Titre"`, 'Aé').catch(() => {})));
  if (f.logo && !f.image) f.image = await new Promise(ok => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => { try { const c = document.createElement('canvas'); c.width = c.height = 480; const d = c.getContext('2d'), k = 480 / Math.max(i.naturalWidth, i.naturalHeight); d.fillStyle = '#fff'; d.fillRect(0, 0, 480, 480); d.drawImage(i, 240 - i.naturalWidth * k / 2, 240 - i.naturalHeight * k / 2, i.naturalWidth * k, i.naturalHeight * k); d.getImageData(0, 0, 1, 1); ok(c); } catch { ok(null); } }; i.onerror = () => ok(null); i.src = f.logo; });
  const dessin = await DESSINS[DESSINS[f.dessin] ? f.dessin : 'page'](f, P, { ombre }), AV = await Promise.all(f.retours.map((r, i) => image(teindre(avatar(r.av ?? [4, 1, 6, 2, 9, 3, 0][i % 7]), P), 200, 200)));
  const CX = W / 2, al = hasard(4211);

  /* -- les temps : la voix commande, la musique arrondit -- */
  const t2 = Math.max(3.2, .08 + V[0].dur + .42), t3 = t2 + Math.max(2, V[1].dur + .55), bat = (t, mini = 0) => t3 + Math.ceil((Math.max(t, mini) - t3) / B - .02) * B;
  const v3 = t3 + .3, tap = t3 + 1.42, clic = bat(v3 + V[2].dur + .3, t3 + 3.5), G = []; let t = clic + 2 * B; f.gestes.forEach((g, i) => { G.push(t); t = bat(t + V[3 + i].dur + .22, t + 3 * B); });
  const t6 = t; let t7 = bat(t6 + .1 + V[6].dur + 1.5, t6 + 9 * B); while (Math.round((t7 - t3) / B) % 4) t7 += B; const D = t7 + Math.max(3.9, V[7].dur + 1.9), DIT = [.08, t2 + .1, v3, ...G.map(g => g - .04), t6 + .1, t7 + .26];
  const dit = i => m => DIT[i] + (V[i].q[Math.min(m, V[i].q.length - 1)]?.t || 0) - .1;
  const S = [], son = (t, n, g = 1) => S.push([t, n, g]);

  /* -- fond : presque blanc, teinté par la marque, avec un grain invisible qui évite les bandes -- */
  const fond = document.createElement('canvas'); fond.width = W; fond.height = H; { const c = fond.getContext('2d'), g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, P.haut); g.addColorStop(.62, melange(P.haut, P.bas, .8)); g.addColorStop(1, P.bas); c.fillStyle = g; c.fillRect(0, 0, W, H); const r = c.createRadialGradient(CX, H * 1.02, 0, CX, H * 1.02, H * .62); r.addColorStop(0, '#ffffff'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, W, H); const d = c.getImageData(0, 0, W, H), a = d.data; for (let i = 0; i < a.length; i += 4) { const n = al() * 2.4 - 1.2; a[i] += n; a[i + 1] += n; a[i + 2] += n; } c.putImageData(d, 0, 0); }

  /* ---- 1. l'accroche : la même chose, encore et encore ---- */
  const mA = enMots(f.accroche), coupe = (() => { const i = mA.findIndex((m, j) => j < mA.length - 1 && /[.?!…]$/.test(m)); return i < 0 ? 0 : i + 1; })(), deux = coupe > 0;
  const tw = haut ? 930 : 1640, yT = haut ? 318 : 158, sT = haut ? 150 : 148, uneA = deux ? coller(f.accroche).split(' ').slice(0, coupe).join(' ') : accent(f.accroche), A1 = (o => haut || o.nl < 2 ? o : texte(uneA, { s: 96, w: tw, lignes: 2, enc: P.encre }))(texte(uneA, { s: sT, w: tw, lignes: haut ? 3 : 2, enc: P.encre })), A2 = deux ? texte('*' + coller(f.accroche).replace(/\*/g, '').split(' ').slice(coupe).join(' ') + '*', { s: sT * 1.08, w: tw, lignes: haut ? 3 : 2 }) : null, tA2 = deux ? dit(0)(coupe) : 0;
  const cw = haut ? 560 : 430, ch = cw * 1.2, cy1 = haut ? 1060 : 660, pas = { x: cw * 1.13, y: ch * 1.1 }, grille = []; { const nx = haut ? 3 : 6, ny = haut ? 3 : 3; for (let i = -nx; i <= nx; i++) for (let j = -ny; j <= ny; j++) grille.push({ i, j, d: Math.hypot(i * pas.x, j * pas.y) / cw, r: (al() - .5) * .1, a: al() }); grille.sort((a, b) => a.d - b.d); }
  const coups = [-.5, .34, .92, 1.34, 1.66], recul = Math.min(1.86, t2 - 1.3), jit = [-.05, .045, -.03, .06, -.012], echos = f.echos && f.echos.length ? f.echos : ['Encore', 'Pareil', 'Encore', 'Toujours pareil', 'Encore'], ET = echos.slice(0, 5).map(e => texte(e, { s: 40, g: 600, ls: -.03, al: 'g', enc: P.encre })), carteGrise = dessin.gris(cw);
  coups.forEach((t, i) => { son(t, 'basse', .3); son(t, 'pop', .9); son(t + .02, 'clic', .35); }); son(recul, 'whoosh', .9); for (let i = 0; i < 12; i++) son(recul + .1 + i * .055, 'tic', .8);
  function s1(c, T) {
    const fin = t2 + .5; if (T > fin) return; const dz = ioC(pr(T, recul, 1.05)), z = zg(1, haut ? .47 : .5, dz) * (1 + .03 * pr(T, -.5, 2.4) * (1 - dz)), cyz = mix(cy1, haut ? 1130 : 690, dz);
    c.save(); c.translate(CX, cyz); c.scale(z, z);
    grille.slice(1).forEach(g => { const a = recul + .04 + g.d * .105 + g.a * .05, k = res(T - a, .66, 12); if (T < a) return; const h = iC(pr(T, t2 - .28 + (1 - g.d / 9) * .04 + g.a * .05, .36)); if (h >= 1) return; c.save(); c.globalAlpha = pr(T, a, .08); c.translate(mix(g.i * pas.x, 0, h), mix(g.j * pas.y + (1 - k) * 260, (H / 2 - cyz) / z, h)); c.rotate(g.r * (1 - .6 * k) + h * (g.a - .5) * 2.4); const e = (.6 + .4 * k) * (1 - .97 * h); c.scale(e, e); ombre(c, -cw / 2, -ch / 2, cw, ch, 40, .7); c.drawImage(carteGrise, -cw / 2, -ch / 2, cw, ch); c.restore(); });
    /* le paquet du milieu : chaque carte claque sur la précédente */
    coups.forEach((a, i) => { const u = T - a, k = res(u, .6, 13); if (u <= 0) return; const h = iC(pr(T, t2 - .26, .36)); if (h >= 1) return; const derr = coups.filter((b, j) => j > i).reduce((s, b) => s + res(T - b, .8, 12), 0); if (derr > 3.2 && i < coups.length - 4) return; c.save(); c.globalAlpha = pr(u, 0, .06); c.translate(mix((1 - k) * (i % 2 ? 420 : -420), 0, h), mix((1 - k) * 560 - derr * 24 * (1 - dz), (H / 2 - cyz) / z, h)); c.rotate(mix((1 - k) * (i % 2 ? .5 : -.5) + jit[i] * (1 - dz), 1.1, h)); const e = (1 + .22 * (1 - k)) * (1 - derr * .018) * (1 - .97 * h); c.scale(e, e); ombre(c, -cw / 2, -ch / 2, cw, ch, 40); c.drawImage(carteGrise, -cw / 2, -ch / 2, cw, ch); c.restore(); });
    /* ce que les gens répondent, à chaque coup */
    coups.slice(0, 4).forEach((a, i) => { const o = ET[i % ET.length], u = T - a - .16, k = res(u, .58, 14), s = pr(T, recul - .05, .2); if (u <= 0 || s >= 1) return; const g = i % 2 ? -1 : 1, lw = o.w + 62, X = g * (cw / 2 + (haut ? -34 : 96)) - (g < 0 ? lw : 0) + (haut && g > 0 ? -lw * .35 : 0) + (haut && g < 0 ? lw * .35 : 0), Y = [-ch * .1, ch * .2, -ch * .36, ch * .4][i] - u * 16; c.save(); c.globalAlpha = pr(u, 0, .07) * (1 - s); c.translate(X + lw / 2, Y); c.scale(.4 + .6 * k, .4 + .6 * k); ombre(c, -lw / 2, -42, lw, 84, 42, .9); pave(c, -lw / 2, -42, lw, 84, 42, '#fff'); ecrire(c, P, o, T, -lw / 2 + 31, 0, { net: 1 }); c.restore(); });
    c.restore();
    /* le titre garde sa bande claire, rien ne passe dessous */
    const v = pr(T, recul, .4) * (1 - pr(T, t2 - .1, .3)); if (v > 0) { const b = haut ? 620 : 390, g = c.createLinearGradient(0, 0, 0, b); g.addColorStop(0, P.haut); g.addColorStop(.72, voile(P.haut, .97)); g.addColorStop(1, voile(P.haut, 0)); c.save(); c.globalAlpha = v; c.fillStyle = g; c.fillRect(0, 0, W, b); c.restore(); }
    ecrire(c, P, A1, T, CX, yT, { t0: -1.1, pas: .02, t1: deux ? tA2 - .16 : t2 - .2 }); if (A2) ecrire(c, P, A2, T, CX, yT, { quand: m => dit(0)(coupe + m), t1: t2 - .2, rw: 13 });
  }

  /* ---- 2. la promesse : très gros, puis tout file vers le logo ---- */
  const src2 = accent(f.promesse), m2 = src2.match(/^(.*?)\s*\*(.+)\*(\s*[?!.…]*)$/), debut = m2 && m2[1] ? m2[1] : '', fort2 = '*' + (m2 ? m2[2] : src2.replace(/\*/g, '')) + (m2 && m2[3].trim() ? '\u00a0' + m2[3].trim() : '') + '*', nDeb = debut ? enMots(debut).length : 0;
  const Q1 = debut ? texte(debut, { s: haut ? 118 : 128, w: tw, lignes: 2, enc: P.encre }) : null, Q2 = texte(fort2, { s: haut ? 320 : 340, w: haut ? 960 : 1560, lignes: haut ? 2 : 1, ls: -.03 }), y2 = H / 2 + (Q1 ? (Q1.h * .5) : 0);
  son(t2 - .18, 'whoosh', .8); son(t2 + .04, 'basse', .7); son(dit(1)(nDeb), 'pop', .8); son(t3 - .46, 'whoosh', 1); son(t3 - .42, 'montee', .75);
  /* le logo du client, son vrai logo quand on l'a, sinon l'initiale dans sa couleur */
  const NL = texte(f.nom, { s: 200, w: haut ? 640 : 1150, ls: -.045, al: 'g', enc: P.encre }), lc = NL.s * 1.02, esp = NL.s * .2, wl = lc + esp + NL.w, xl = -wl / 2, ini = texte('*' + lettres(f.nom)[0].toUpperCase() + '*', { s: lc * .62, ls: 0 });
  function pastille(c, e = 1) { c.save(); c.scale(e, e); ombre(c, -lc / 2, -lc / 2, lc, lc, lc * .26, .8); if (f.image) { c.save(); rect(c, -lc / 2, -lc / 2, lc, lc, lc * .24); c.clip(); c.drawImage(f.image, -lc / 2, -lc / 2, lc, lc); c.restore(); } else { const g = c.createLinearGradient(0, -lc / 2, 0, lc / 2); g.addColorStop(0, P.V1); g.addColorStop(1, P.V2); pave(c, -lc / 2, -lc / 2, lc, lc, lc * .24, g); c.font = `700 ${lc * .64}px ${FAM}`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(lettres(f.nom)[0].toUpperCase(), 0, lc * .23); } c.restore(); }
  function enseigne(c, T, a, x, y, k) { const u = T - a; if (u < -.05) return; const gl = res(u - .1, .76, 9.5), e = res(u + .05, .5, 17), dx = (1 - gl) * (wl / 2 - lc / 2); c.save(); c.translate(x, y); c.scale(k, k); ecrire(c, P, NL, T, xl + lc + esp, 0, { t0: a + .2, pas: .035, dy: .9, rz: .55 }); c.translate(xl + lc / 2 + dx, 0); c.rotate((1 - gl) * -.7); pastille(c, e); c.restore(); }
  const onde = (c, T, a, x, y) => [0, .13].forEach(d => { const v = pr(T, a + d, .8); if (v > 0 && v < 1) { c.save(); c.globalAlpha = .55 * (1 - v) ** 1.5; c.strokeStyle = P.V1; c.lineWidth = 9 * (1 - v) + 1.5; c.beginPath(); c.arc(x, y, 70 + Math.hypot(W, H) * .52 * oC(v), 0, 7); c.stroke(); c.restore(); } });
  function s2(c, T) { if (T < t2 - .15 || T > t3 + .4) return; const d = 1 + .035 * pr(T, t2, t3 - t2), v = [CX, H / 2, t3 - .34, .3]; if (Q1) ecrire(c, P, Q1, T, CX, y2 - Q2.h / 2 - Q1.h * .42, { k: d, quand: m => dit(1)(m), vers: v }); ecrire(c, P, Q2, T, CX, y2 + Q1?.h * .12 || H / 2, { k: d, quand: m => dit(1)(nDeb + m), rw: 12, rz: .5, pas: .05, vers: v }); }

  /* ---- 3. la case : la caméra suit la frappe, recule, le doigt touche ---- */
  const yL = haut ? 172 : 104, kL = haut ? .4 : .36, pw = haut ? 930 : 1120, ph = haut ? 156 : 150, yC = haut ? 980 : 590, tb = ph - 40, SA = texte(f.saisie, { s: 62, w: pw - tb - 130, g: 500, ls: -.035, al: 'g', enc: P.encre }), nS = SA.L.length, ecart = Math.min(.055, 1.05 / nS), finS = tap + nS * ecart, rec = finS + .02;
  const mE = enMots(f.entree), nomN = enMots(f.nom).length, iNom = mE.findIndex(m => m.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase() === enMots(f.nom)[0].replace(/[^\p{L}\p{N}]/gu, '').toLowerCase()), d3 = iNom >= 0 && iNom < 3 && mE.length - iNom - nomN > 1 ? iNom + nomN : 0;
  const T3 = texte(accent(coller(f.entree).split(' ').slice(d3).join(' ').replace(/[.]$/, '').replace(/^\*?./, x => x.toUpperCase())), { s: haut ? 104 : 112, w: tw, lignes: 2, enc: P.encre }), tT3 = Math.max(rec + .12, dit(2)(d3));
  son(t3 - .02, 'impact', .62); son(t3, 'basse', 1.1); for (let i = 0; i < 5; i++) son(t3 + .2 + i * .06, 'pop', .4); son(t3 + 1.02, 'whoosh', .7); for (let i = 0; i < nS; i++) son(tap + i * ecart, 'tic', .9); son(rec, 'whoosh', .6); son(clic, 'clic', 1); son(clic + .06, 'whoosh', 1); son(clic + .1, 'basse', .8);
  const camC = T => { const re = io(pr(T, rec, .62)), en = oQ(pr(T, t3 + 1.16, .42)), z = mix(haut ? 2.5 : 2.9, 1, re), av = cl((T - tap) / (nS * ecart)), X = mix(-pw / 2 + 60 + SA.w * av * .96 + (haut ? 30 : 120), 0, re); return { z, x: CX - X * z, y: mix(H / 2, yC, re) + (1 - en) * 760, re }; };
  function fleche_(c, s, h) { c.save(); c.scale(s / 110, s / 110); c.strokeStyle = '#fff'; c.lineWidth = 10; c.lineCap = c.lineJoin = 'round'; c.beginPath(); if (h) { c.moveTo(0, 25); c.lineTo(0, -25); c.moveTo(-22, -3); c.lineTo(0, -25); c.lineTo(22, -3); } else { c.moveTo(-25, 0); c.lineTo(25, 0); c.moveTo(3, -22); c.lineTo(25, 0); c.lineTo(3, 22); } c.stroke(); c.restore(); }
  const degr = (c, y0, y1) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, melange(P.V1, P.V2, .45)); g.addColorStop(1, P.V2); return g; };
  function s3(c, T) {
    if (T < t3 - .1) return; const h = io(pr(T, t3 + .98, .44)); if (T < t7 - .1) { onde(c, T, t3, CX, H / 2); c.save(); enseigne(c, T, t3, haut ? CX : mix(CX, 170 + wl * kL / 2, io(pr(T, clic + .04, .55))), mix(H / 2, yL, h), mix(1.03 - .03 * oQ(pr(T, t3 + .4, .6)), kL, h) * (1 - iC(pr(T, t7 - .34, .26)))); c.restore(); }
    if (T < t3 + 1.1 || T > clic + .7) return; const q = camC(T), part = iC(pr(T, clic + .1, .26)), ap = bosse(T, clic);
    c.save(); c.translate(q.x, q.y); c.scale(q.z, q.z); c.globalAlpha = 1 - part; const r = 46; ombre(c, -pw / 2, -ph / 2, pw, ph, r); pave(c, -pw / 2, -ph / 2, pw, ph, r, '#fff'); ecrire(c, P, SA, T, -pw / 2 + 54, 0, { t0: tap, pas: ecart, dy: .2, rw: 26, rz: .8 });
    if (T < clic && (T < finS || Math.sin(T * 13) > -.2)) { const i = Math.min(nS, Math.floor((T - tap) / ecart) + 1), l = T < tap ? null : SA.L[i - 1]; jauge.font = `500 ${SA.s}px ${FAM}`; const x = -pw / 2 + 54 + (l ? l.x + jauge.measureText(l.c).width / 2 + 4 : 0); pave(c, x, -SA.s * .58, 5.5, SA.s * 1.16, 3, P.V2); }
    c.restore();
    /* le bouton ne disparaît pas : il devient la carte (voir s4) */
    if (T < clic + .05) { c.save(); c.translate(q.x, q.y); c.scale(q.z, q.z); c.translate(pw / 2 - 20 - tb / 2, 0); c.scale(1 - .1 * ap, 1 - .1 * ap); pave(c, -tb / 2, -tb / 2, tb, tb, 34, degr(c, -tb / 2, tb / 2)); fleche_(c, tb, 1); c.restore(); }
    ecrire(c, P, T3, T, CX, yC - ph / 2 - (haut ? 96 : 92) - T3.h / 2, { t0: tT3, pas: Math.min(.024, .5 / T3.L.length), t1: clic + .02, pas1: .004 });
  }

  /* ---- 4. trois gestes : une seule carte, elle change sous les yeux ---- */
  const kw = haut ? 750 : 640, kh = kw * 1.2, kx = haut ? CX : 1330, ky = haut ? 1010 : 610, xb = CX + pw / 2 - 20 - tb / 2;
  const TG = f.gestes.map(g => { const t = haut ? accent(g.dit.replace(/[.]$/, '')).replace(/^([^*]*)\*/, (m, a) => '*' + a).replace(/\*\*/g, '*') : '*' + coller(g.dit).replace(/[.*]/g, '') + '*', o = { w: haut ? 900 : 790, al: haut ? 'c' : 'g', enc: P.encre }, un = texte(t, { s: haut ? 138 : 150, ...o }); return un.s >= 92 ? un : texte(t, { s: 112, lignes: 2, ...o }); }), PU = f.gestes.map(g => texte(g.puce, { s: haut ? 44 : 42, g: 600, ls: -.03, al: 'g', enc: P.encre, w: haut ? 250 : 420 })), lp = PU.map(o => o.w + (haut ? 72 : 150)), tot = lp.reduce((a, b) => a + b + 20, -20);
  const posP = i => haut ? [CX - tot / 2 + lp.slice(0, i).reduce((a, b) => a + b + 20, 0) + lp[i] / 2, ky + kh / 2 + 118] : [170 + lp[i] / 2, 560 + i * 122];
  G.forEach((g, i) => { son(g - .3, 'whoosh', .45); son(g, 'clic', .9); son(g + .02, ['ding', 'ding', 'ding'][i], .55); son(g + .03, 'basse', .55); });
  function s4(c, T) {
    if (T < clic + .04 || T > t7 + .3) return; const m = res(T - clic - .05, .74, 9.5), dep = io(pr(T, t6 - .06, .62)), etat = dessin.etat(T, G), fl = Math.sin((T - clic) * 1.5) * 5, coup = G.reduce((a, g) => a + .032 * Math.exp(-Math.max(0, T - g) * 7) * (T >= g ? 1 : 0), 0);
    /* le bouton grandit en carte, le blanc s'ouvre du centre, puis l'image arrive */
    const w0 = mix(tb, kw, m), h0 = mix(tb, kh, m), x0 = mix(xb, kx, ioC(pr(T, clic + .05, .5))), y0 = mix(yC, ky, m) + fl * (1 - dep), r0 = mix(34, 52, m), ouv = pr(T, clic + .2, .42);
    if (dep < 1 || true) { const C = ecranP(T), sc = 1 + coup, ww = mix(w0, C.cw, dep), hh = mix(h0, C.cw * 1.2, dep), xx = mix(x0, C.cx, dep), yy = mix(y0, C.cy, dep); c.save(); if (dep > 0) telephone(c, T, dep, C); c.translate(xx + (dep > 0 ? C.vx * dep : 0), yy - Math.sin(dep * Math.PI) * 40); c.rotate((1 - m) * -.1 + Math.sin(T * .9) * .006 * (1 - dep)); c.scale(sc * C.e, sc * C.e); c.globalAlpha = C.op;
      if (dep < 1) ombre(c, -ww / 2, -hh / 2, ww, hh, r0, 1 - dep); rect(c, -ww / 2, -hh / 2, ww, hh, mix(r0, 30, dep)); c.save(); c.clip(); c.fillStyle = degr(c, -hh / 2, hh / 2); c.fillRect(-ww / 2, -hh / 2, ww, hh);
      if (ouv > 0) { c.beginPath(); c.arc(0, 0, oC(ouv) * Math.hypot(ww, hh) * .55, 0, 7); c.clip(); c.fillStyle = '#fff'; c.fillRect(-ww / 2, -hh / 2, ww, hh); c.save(); const k = ww / kw; c.scale(k, k); const b = mix(15, 0, dep); dessin.carte(c, kw - 2 * b, etat, T); c.restore(); } c.restore(); c.restore(); }
    const so = pr(T, t6 - .1, .2);
    TG.forEach((o, i) => { const z = i < 2 ? G[i + 1] - .2 : t6 - .16; if (haut) ecrire(c, P, o, T, CX, mix(yT + 50, yT + 50, 0), { quand: m => Math.max(G[i] - .1, dit(3 + i)(m)), t1: z, pas1: .006 }); else ecrire(c, P, o, T, 170, 330, { quand: m => Math.max(G[i] - .1, dit(3 + i)(m)), t1: z, pas1: .006 }); });
    PU.forEach((o, i) => { const u = res(T - clic - .34 - i * .07, .6, 13), [x, y] = posP(i), on = pr(T, G[i], .16); if (u <= 0 || so >= 1) return; const a = haut ? 92 : 100, l = lp[i], e = (1 - .08 * bosse(T, G[i], .1)) * (.6 + .4 * u); c.save(); c.globalAlpha = pr(T, clic + .34 + i * .07, .08) * (1 - so); c.translate(x - (haut ? 0 : so * 90), y + (1 - u) * 130 + (haut ? so * 90 : 0)); c.scale(e, e); ombre(c, -l / 2, -a / 2, l, a, 46, .8); pave(c, -l / 2, -a / 2, l, a, 46, '#fff'); if (on > 0) { c.save(); rect(c, -l / 2, -a / 2, l, a, 46); c.clip(); rond(c, 0, 0, oC(on) * l * .6, P.V2); c.restore(); }
      const xt = -l / 2 + (haut ? 36 : 106); if (!haut) { const k = res(T - G[i] - .05, .5, 17); rond(c, -l / 2 + 56, 0, 22, on > .5 ? '#fff' : P.voile); if (k > 0) { c.save(); c.translate(-l / 2 + 56, 0); c.scale(k, k); c.strokeStyle = P.V2; c.lineWidth = 6; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-9, 1); c.lineTo(-2, 8); c.lineTo(10, -7); c.stroke(); c.restore(); } } ecrire(c, P, o, T, xt, 0, { net: 1, col: on > .45 ? '#fff' : P.encre }); c.restore(); });
  }

  /* ---- 5. le résultat : la carte entre dans le téléphone, les réponses tombent, il vibre ---- */
  const T6 = texte(accent(f.resultat.replace(/[.]$/, '')), { s: haut ? 126 : 132, w: haut ? 930 : 800, lignes: haut ? 2 : 3, al: haut ? 'c' : 'g', enc: P.encre }), pz = haut ? { w: 620, h: 1230, x: CX, y: 1212 } : { w: 500, h: 1010, x: 1330, y: 660 }, nt = f.retours.length, tN = []; { let a = Math.max(t6 + 2 * B, bat(DIT[6] + V[6].dur * .55)); [0, 2, 3, 4, 4.5, 5, 5.5].slice(0, nt).forEach(k => tN.push(a + k * B)); while (tN.at(-1) > t7 - .8) { const s = (t7 - .9 - tN[0]) / (tN.at(-1) - tN[0]); tN.forEach((x, i) => tN[i] = tN[0] + (x - tN[0]) * Math.min(.98, s)); } }
  tN.forEach((t, i) => { son(t, f.vente ? 'vente' : 'pop', f.vente ? .9 : 1.3); if (!f.vente) son(t + .01, 'ding', .5 - i * .03); son(t - .05, 'whoosh', .2); }); son(t6 - .05, 'whoosh', .9); son(t6 + .36, 'basse', .7);
  const NN = f.retours.map(r => ({ a: texte(r.qui, { s: 30, g: 600, ls: -.02, al: 'g', enc: P.gris, w: 420 }), b: texte(r.quoi, { s: 44, g: 600, ls: -.035, al: 'g', enc: P.encre, w: 500 }) })), nw = haut ? 720 : 640, nh = 142, mnt = texte('maintenant', { s: 25, g: 500, ls: -.01, al: 'g', enc: P.gris });
  function ecranP(T) { const d = tN.filter(x => T >= x).at(-1), u = d === undefined ? 9 : T - d, z = 1 + .055 * ioC(pr(T, tN[0] - .2, t7 - tN[0])), f_ = iC(pr(T, t7 - .36, .34)); return { cw: (pz.w - 36) * z, cx: mix(pz.x, CX, f_), cy: mix(pz.y + pz.h * .07 * z, H / 2, f_), vx: Math.sin(u * 92) * Math.exp(-u * 11) * 9, e: 1 - .96 * f_, op: 1 - pr(T, t7 - .08, .08), z, f: f_, x: mix(pz.x, CX, f_), y: mix(pz.y, H / 2, f_) }; }
  function telephone(c, T, dep, C) { const k = res(T - t6 - .02, .78, 8.5), w = pz.w, h = pz.h; c.save(); c.globalAlpha *= C.op * pr(dep, 0, .15); c.translate(C.x + C.vx, C.y + (1 - k) * 900); c.rotate((1 - k) * .1 + C.vx * .0016); c.scale(C.z * C.e, C.z * C.e); ombre(c, -w / 2, -h / 2, w, h, 88, 1.25); pave(c, -w / 2, -h / 2, w, h, 88, P.encre); c.strokeStyle = voile(P.V0, .35); c.lineWidth = 3; rect(c, -w / 2 + 2, -h / 2 + 2, w - 4, h - 4, 86); c.stroke(); const g = c.createLinearGradient(0, -h / 2, w * .3, h / 2); g.addColorStop(0, P.V1); g.addColorStop(.55, P.V2); g.addColorStop(1, P.V3); pave(c, -w / 2 + 15, -h / 2 + 15, w - 30, h - 30, 74, g); pave(c, -74, -h / 2 + 34, 148, 40, 20, P.encre); c.font = `600 ${w * .2}px ${FAM}`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText('9:41', 0, -h / 2 + w * .32); c.restore(); }
  function s5(c, T) {
    if (T < t6 || T > t7 + .2) return; const C = ecranP(T);
    if (haut) ecrire(c, P, T6, T, CX, yT + 84, { quand: dit(6), t1: t7 - .4, pas1: .006 }); else ecrire(c, P, T6, T, 170, H / 2 + 20, { quand: dit(6), t1: t7 - .4, pas1: .006 });
    const Y0 = pz.y - pz.h / 2 + (haut ? 310 : 250);
    for (let i = nt - 1; i >= 0; i--) { const u = T - tN[i]; if (u <= 0) continue; const k = res(u, .56, 13), rg = tN.reduce((s, x, j) => j > i ? s + res(T - x, .62, 13) : s, 0), y = Y0 + rg * (nh + 16) - (1 - k) * 170, e = (.66 + .34 * k) * (1 - .96 * C.f), o = NN[i], s = haut ? 1 : .94, X = mix(pz.x, CX, C.f), Y = mix(y, H / 2, C.f); if (rg > (haut ? 5.2 : 4.2)) continue;
      c.save(); c.globalAlpha = pr(u, 0, .07) * C.op * (1 - pr(rg, haut ? 4.4 : 3.5, .7)); c.translate(X, Y); c.scale(e * s, e * s); ombre(c, -nw / 2, -nh / 2, nw, nh, 42, 1); pave(c, -nw / 2, -nh / 2, nw, nh, 42, '#fff'); c.drawImage(AV[i], -nw / 2 + 24, -47, 94, 94); ecrire(c, P, o.a, T, -nw / 2 + 142, -32, { net: 1 }); ecrire(c, P, o.b, T, -nw / 2 + 142, 20, { net: 1 }); ecrire(c, P, mnt, T, nw / 2 - 28 - mnt.w, -32, { net: 1 }); c.restore(); }
    /* ce qui part du téléphone à chaque réponse */
    tN.forEach((a, i) => { for (let j = 0; j < 3; j++) { const u = T - a - j * .07, v = pr(u, 0, 1.25); if (v <= 0 || v >= 1 || C.f > 0) continue; const g = (i + j) % 2 ? 1 : -1, x = pz.x + g * (pz.w / 2 + 18 + 54 * oC(v) + Math.sin(u * 5 + j) * 16), y = pz.y + 180 - j * 90 - v * 520, e = res(u, .5, 14) * (1 - iC(v)); c.save(); c.translate(x, y); c.rotate(Math.sin(u * 4 + i) * .25); c.scale(e * .62, e * .62); c.fillStyle = j % 2 ? P.V1 : P.V2; c.fill(COEUR); c.restore(); } });
  }
  const mise = texte('Mise en scène', { s: 24, g: 500, ls: -.01, enc: P.gris });

  /* ---- 6. la fin : le logo, l'appel, l'adresse, le clic ---- */
  const fM = enMots(f.fin), fN = enMots(f.nom).length, sauteNom = fM.slice(0, fN).join(' ').replace(/[^\p{L}\p{N} ]/gu, '').toLowerCase() === enMots(f.nom).join(' ').replace(/[^\p{L}\p{N} ]/gu, '').toLowerCase() && fM.length > fN + 1 ? fN : 0;
  const T7 = texte(accent(coller(f.fin).split(' ').slice(sauteNom).join(' ').replace(/[.]$/, '')), { s: haut ? 118 : 120, w: tw, lignes: 2, enc: P.encre }), U = texte(f.url, { s: 70, g: 600, ls: -.04, al: 'g', enc: P.encre, w: haut ? 700 : 760 }), uw = U.w + 54 + 40 + tb + 20, yF = haut ? [700, 912, 1130] : [352, 560, 746], tU = Math.max(t7 + 1.35, DIT[7] + V[7].dur * .7), tK = bat(tU + .95);
  son(t7 - .4, 'montee', .8); son(t7 - .02, 'impact', .62); son(t7, 'basse', 1.1); son(t7 + .62, 'whoosh', .4); son(tU, 'whoosh', .5); son(tU + .04, 'pop', .8); for (let i = 0; i < U.L.length; i++) son(tU + .12 + i * .03, 'tic', .6); son(tK, 'clic', 1); son(tK + .03, 'ding', .8);
  function s6(c, T) {
    if (T < t7 - .1) return; onde(c, T, t7, CX, H / 2); const h = ioC(pr(T, t7 + .56, .46)), d = pr(T, t7 + 1, 3.4), z = 1 + .022 * d; c.save(); c.translate(CX, H / 2); c.scale(z, z); c.translate(-CX, -H / 2); enseigne(c, T, t7, CX, mix(H / 2, yF[0], h), haut ? 1.06 : 1);
    ecrire(c, P, T7, T, CX, yF[1], { quand: m => Math.max(t7 + .72, dit(7)(sauteNom + m)), pas: .03 }); const k = res(T - tU, .66, 11), ap = bosse(T, tK), ok = pr(T, tK, .3);
    if (k > 0) { c.save(); c.globalAlpha = pr(T, tU, .08); c.translate(CX, yF[2] + (1 - k) * 150); c.scale(.7 + .3 * k, .7 + .3 * k); ombre(c, -uw / 2, -ph / 2, uw, ph, 46); pave(c, -uw / 2, -ph / 2, uw, ph, 46, '#fff'); ecrire(c, P, U, T, -uw / 2 + 54, 0, { t0: tU + .1, pas: .03 }); c.translate(uw / 2 - 20 - tb / 2, 0); c.scale((1 - .12 * ap) * (1 + .05 * Math.sin(ok * Math.PI)), (1 - .12 * ap) * (1 + .05 * Math.sin(ok * Math.PI))); pave(c, -tb / 2, -tb / 2, tb, tb, 34, degr(c, -tb / 2, tb / 2)); fleche_(c, tb, 0); c.restore(); }
    c.restore(); const bx = CX + (uw / 2 - 20 - tb / 2) * 1.01 + 8, by = yF[2] + 16; souris(c, P, T, [[tU + .2, W + 60, H * .86], [tK - .12, bx, by], [tK + .14, bx, by], [D + 1, bx + 26, by + 40]], [tK], haut ? 3.2 : 2.9);
  }
  S.sort((a, b) => a[0] - b[0]);
  function peindre(c, T) {
    c.save(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.drawImage(fond, 0, 0); s1(c, T); s2(c, T); s3(c, T); s5tard(c, T); c.restore();
  }
  function s5tard(c, T) {
    s4(c, T); s5(c, T);
    const bx = CX + pw / 2 - 20 - tb / 2 + 10; if (T < G[0]) souris(c, P, T, [[rec + .1, W + 80, H * .9], [clic - .1, bx, yC + 18], [clic + .08, bx, yC + 18], [G[0] - .14, posP(0)[0] + 30, posP(0)[1] + 20], [G[0] + .01, posP(0)[0] + 30, posP(0)[1] + 20]], [clic, G[0]], haut ? 3.2 : 2.8); else souris(c, P, T, [[G[0], posP(0)[0] + 30, posP(0)[1] + 20], [G[0] + .2, posP(0)[0] + 30, posP(0)[1] + 20], [G[1] - .1, posP(1)[0] + 30, posP(1)[1] + 20], [G[1] + .2, posP(1)[0] + 30, posP(1)[1] + 20], [G[2] - .1, posP(2)[0] + 30, posP(2)[1] + 20], [G[2] + .2, posP(2)[0] + 30, posP(2)[1] + 20], [G[2] + 1, W + 120, H + 80]], G, haut ? 3.2 : 2.8);
    s6(c, T); const m = pr(T, tN[0], .2) * (1 - pr(T, t7 - .4, .2)); if (m > 0) ecrire(c, P, mise, T, haut ? CX : 230 + 24, H - 36, { net: 1, op: m });
  }
  return { W, H, dur: D, peindre, sons: S, phrases, vrai, segments: V.map((v, i) => ({ de: v.a, a: v.z, t: DIT[i] })), musique: { fort: t3, creux: [t2 - .25, t3], fin: [t7 - .36, t7] }, reperes: { t2, t3, clic, G, t6, tN, t7, tU, tK }, palette: P, affiche: G[2] + 1.1 };
}
const COEUR = new Path2D('M0 40C-36 14 -42 -8 -34 -22C-26 -38 -6 -36 0 -20C6 -36 26 -38 34 -22C42 -8 36 14 0 40Z');

/* dessins maison, aucun visage réel, aucune marque */
const DECOR={
 rue:`<rect width="800" height="960" fill="#D6D3E3"/><rect y="0" width="800" height="430" fill="#E9E7F1"/><g fill="#C3BFD4"><rect x="30" y="190" width="230" height="420"/><rect x="560" y="120" width="240" height="490"/></g><g fill="#B2ADC7"><rect x="260" y="270" width="300" height="340"/></g><g fill="#E9E7F1"><rect x="62" y="230" width="60" height="78"/><rect x="164" y="230" width="60" height="78"/><rect x="62" y="350" width="60" height="78"/><rect x="164" y="350" width="60" height="78"/><rect x="600" y="170" width="62" height="80"/><rect x="706" y="170" width="62" height="80"/><rect x="600" y="300" width="62" height="80"/><rect x="706" y="300" width="62" height="80"/><rect x="300" y="320" width="54" height="66"/><rect x="384" y="320" width="54" height="66"/><rect x="468" y="320" width="54" height="66"/></g><rect y="610" width="800" height="350" fill="#A9A4BF"/><rect y="610" width="800" height="26" fill="#BDB8D0"/><g fill="#CFCBDD"><rect x="60" y="830" width="150" height="14" rx="7"/><rect x="330" y="830" width="150" height="14" rx="7"/><rect x="600" y="830" width="150" height="14" rx="7"/></g>`,
 mer:`<defs><linearGradient id="ci" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3F37C9"/><stop offset=".55" stop-color="#8F7BFF"/><stop offset="1" stop-color="#E4DEFF"/></linearGradient></defs><rect width="800" height="620" fill="url(#ci)"/><circle cx="560" cy="430" r="118" fill="#fff" opacity=".22"/><circle cx="560" cy="430" r="84" fill="#fff"/><path d="M0 470L120 350L210 430L330 300L470 470L560 540H0Z" fill="#4B47D0" opacity=".55"/><rect y="500" width="800" height="120" fill="#5E5CE6"/><g fill="#fff" opacity=".55"><rect x="470" y="520" width="180" height="8" rx="4"/><rect x="510" y="546" width="110" height="8" rx="4"/><rect x="80" y="560" width="120" height="7" rx="3"/></g><rect y="610" width="800" height="350" fill="#332BA6"/><rect y="610" width="800" height="20" fill="#C9C1FF"/><g fill="#8F7BFF"><rect x="60" y="830" width="150" height="14" rx="7"/><rect x="330" y="830" width="150" height="14" rx="7"/><rect x="600" y="830" width="150" height="14" rx="7"/></g><g transform="translate(96 610)"><path d="M-10 6C10 -140 0 -260 34 -400L56 -396C30 -260 36 -140 24 6Z" fill="#17151F"/><g fill="#17151F"><path d="M44 -400C-20 -470 -100 -440 -130 -370C-70 -410 -10 -410 44 -390Z"/><path d="M44 -400C110 -480 190 -440 214 -360C160 -410 100 -412 44 -388Z"/><path d="M44 -404C20 -490 -50 -530 -110 -510C-50 -490 0 -450 44 -396Z"/><path d="M44 -404C70 -500 140 -530 196 -500C140 -486 90 -450 44 -396Z"/><path d="M44 -396C0 -380 -50 -320 -46 -260C-20 -320 20 -350 48 -386Z"/></g></g>`};
const tete=`<path d="M352 236h96v70c0 40-96 40-96 0Z" fill="#E3A97F"/><path d="M352 262c22 26 74 26 96 0v24c-24 18-72 18-96 0Z" fill="#00000022"/><rect x="312" y="66" width="176" height="198" rx="86" fill="#F0BF9C"/><path d="M306 158C290 60 346 24 410 28C480 28 520 74 494 160C486 126 476 112 462 106C412 114 368 106 340 104C326 118 314 136 306 158Z" fill="#2A1B14"/><circle cx="366" cy="164" r="9" fill="#17151F"/><circle cx="434" cy="164" r="9" fill="#17151F"/><path d="M374 214C388 226 412 226 426 214" fill="none" stroke="#17151F" stroke-width="7" stroke-linecap="round"/>`;
const TENUE={
 tee:`<path d="M330 600h140l14 270h-70l-14-190l-14 190h-70Z" fill="#8E8AA3"/><path d="M322 866h72v26h-90c0-16 8-24 18-26ZM406 866h72c10 2 18 10 18 26h-90Z" fill="#fff"/><path d="M300 300C330 284 470 284 500 300L560 460L506 482L484 420V620H316V420L294 482L240 460Z" fill="#BDB8D0"/><path d="M240 460L294 482L300 600L266 604ZM560 460L506 482L500 600L534 604Z" fill="#F0BF9C"/>`,
 costume:`<path d="M330 600h140l14 270h-70l-14-190l-14 190h-70Z" fill="#241C7A"/><path d="M322 866h72v26h-90c0-16 8-24 18-26ZM406 866h72c10 2 18 10 18 26h-90Z" fill="#17151F"/><path d="M296 300C330 282 470 282 504 300L566 480L536 606L496 598L508 490L488 440V650H312V440L292 490L304 598L264 606L234 480Z" fill="#332BA6"/><path d="M356 286L400 420L444 286Z" fill="#fff"/><path d="M388 312h24l10 22-22 96-22-96Z" fill="#8F7BFF"/><path d="M352 284L400 430L330 372L318 296ZM448 284L400 430L470 372L482 296Z" fill="#4B47D0"/><circle cx="400" cy="480" r="7" fill="#C9C1FF"/><circle cx="400" cy="530" r="7" fill="#C9C1FF"/><circle cx="286" cy="610" r="21" fill="#F0BF9C"/><circle cx="514" cy="610" r="21" fill="#F0BF9C"/>`};
/* lunettes : arrivent avec la tenue */
const LUN=`<path d="M326 146h148v10l-8 34c-4 12-46 12-52 0l-6-24h-16l-6 24c-6 12-48 12-52 0l-8-34Z" fill="#17151F"/><path d="M346 156l20 0-14 26Z" fill="#fff" opacity=".35"/>`;
const ROUE=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 110" width="110" height="110"><circle cx="55" cy="55" r="52" fill="#17151F"/><circle cx="55" cy="55" r="32" fill="#E4DEFF"/>${[0,72,144,216,288].map(a=>`<rect x="50" y="25" width="10" height="30" rx="4" fill="#5E5CE6" transform="rotate(${a} 55 55)"/>`).join('')}<circle cx="55" cy="55" r="9" fill="#17151F"/></svg>`;
const VOITURE=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 260" width="640" height="260"><ellipse cx="320" cy="244" rx="300" ry="14" fill="#17151F" opacity=".3"/><path d="M18 178C16 138 44 122 110 112C170 104 196 92 240 58C262 42 292 36 346 38C410 40 446 66 480 100C540 106 600 116 616 146C626 168 624 196 612 204H28C20 200 18 190 18 178Z" fill="#7568F5"/><path d="M28 204H612C622 194 624 176 620 160C480 176 200 170 18 172C16 190 20 200 28 204Z" fill="#3F37C9"/><path d="M250 74C268 58 292 52 326 52V104H200C218 98 234 88 250 74ZM340 52C402 52 428 72 454 104H340Z" fill="#17151F"/><path d="M268 70L300 62L268 98H236Z" fill="#fff" opacity=".28"/><path d="M588 128c18 4 28 14 30 26h-40Z" fill="#fff"/><path d="M20 146h34l-8 16H18Z" fill="#E4DEFF"/><path d="M470 100l64-34h34v12l-34 28Z" fill="#17151F" transform="translate(-438 -6)"/><rect x="330" y="122" width="44" height="8" rx="4" fill="#C9C1FF"/></svg>`;
/* une photo complète, à n'importe quel état : {voiture 0..1, tenue 0..1, decor 0..1} */
// petits clients dessinés (aucun visage réel) : av(i) -> svg rond
const PEAU=['#F6CDAE','#E3A97F','#8D5A3A','#FBDCC4','#C68A5E','#5F3B27','#F0BF9C','#D69B6F'],CHEV=['#3B2418','#17151F','#1C1310','#B9652B','#2A1B14','#0F0B0A','#D9A648','#6B6772'],FOND=['#E4E0FF','#D2CBFF','#F0EEFF','#BDB3FF','#DDD8FF','#C9C1FF','#ECE9FF','#D8D2FF'],HAUT=['#5E5CE6','#FFFFFF','#332BA6','#8F7BFF','#17151F','#7568F5','#3F37C9','#A79BFF'];
const COIFF=[ // [derrière, devant]
 ['M26 50C22 12 78 12 74 50L77 78C68 86 32 86 23 78Z','M31 44C30 24 42 20 52 21C64 21 70 30 69 45C64 40 60 34 56 29C50 38 40 41 31 44Z'],
 ['','M30 44C25 20 40 14 52 15C68 15 75 26 70 44C68 38 66 35 63 33C52 35 42 33 36 33C33 36 31 40 30 44Z'],
 ['M50 5a11 11 0 1 0 .1 0Z','M30 45C26 22 40 17 50 17C60 17 74 22 70 45C67 34 60 29 50 29C40 29 33 34 30 45Z'],
 ['M28 40a9 9 0 0 1 4-15a10 10 0 0 1 14-10a10 10 0 0 1 15 2a10 10 0 0 1 10 13a9 9 0 0 1 2 15a9 9 0 0 1-3 13H30a9 9 0 0 1-2-18Z','M31 42a7 7 0 0 1 6-11a8 8 0 0 1 12-3a8 8 0 0 1 13 3a7 7 0 0 1 7 11C64 37 58 35 50 35C42 35 36 37 31 42Z'],
 ['','M31 40C29 22 40 17 50 17C60 17 71 22 69 40C66 33 60 29 50 29C40 29 34 33 31 40Z'],
 ['M26 48C24 14 76 14 74 48L72 66C64 70 36 70 28 66Z','M30 46C28 24 40 19 50 19C60 19 72 24 70 46C70 38 66 33 62 33H38C34 33 30 38 30 46Z'],
 ['','M30 42C24 26 34 13 54 14C70 14 76 28 70 42C68 34 64 30 56 31C46 32 38 28 35 31C32 34 31 38 30 42Z'],
 ['','']];
const BARBE='M32 47C32 66 41 70 50 70C59 70 68 66 68 47C66 55 60 55 56 53C52 51 48 51 44 53C40 55 34 55 32 47Z';
let AVN=0;const avatar=i=>{const s=i%8,p=PEAU[(i*3+(i>7?1:0))%8],c=CHEV[{6:1,7:5,12:5}[i]??(i*5+(i>7?2:0))%8],f=FOND[(i*3+1)%8],h=HAUT[(i*5+2)%8],[a,b]=COIFF[s],id='av'+AVN++,barbu=s===4||s===7;return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%" style="display:block"><defs><clipPath id="${id}"><circle cx="50" cy="50" r="50"/></clipPath></defs><g clip-path="url(#${id})"><rect width="100" height="100" fill="${f}"/>${a?`<path d="${a}" fill="${c}"/>`:''}<path d="M12 104C14 82 32 77 50 77C68 77 86 82 88 104Z" fill="${h}"/><path d="M42 58H58V76C58 84 42 84 42 76Z" fill="${p}"/><path d="M42 64C46 69 54 69 58 64V70C54 73 46 73 42 70Z" fill="#00000022"/><circle cx="31.500" cy="47" r="4" fill="${p}"/><circle cx="68.500" cy="47" r="4" fill="${p}"/><path d="M32 42C32 24 68 24 68 42C68 58 60 67 50 67C40 67 32 58 32 42Z" fill="${p}"/>${barbu?`<path d="${BARBE}" fill="${c}"/>`:''}${b?`<path d="${b}" fill="${c}"/>`:''}<circle cx="43" cy="46" r="2.100" fill="#17151F"/><circle cx="57" cy="46" r="2.100" fill="#17151F"/><path d="M39.500 41.200Q43 39.200 46 41M54 41Q57 39.200 60.500 41.200" stroke="${barbu||s===7?c:'#3a2618'}" stroke-width="1.700" fill="none" stroke-linecap="round"/><path d="M44.500 56Q50 61 55.500 56" stroke="${barbu?'#fff':'#17151F'}" stroke-width="2.200" fill="none" stroke-linecap="round"/>${s===7||s===1&&i>7?`<g fill="none" stroke="#17151F" stroke-width="1.800"><circle cx="43" cy="46" r="5.800"/><circle cx="57" cy="46" r="5.800"/><path d="M48.800 45.500h2.400"/></g>`:''}</g></svg>`};

/* ---------- les dessins : un par famille de métier. Repère 800 x 960, centré. ---------- */
const plan8 = d => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 960" width="800" height="960">${d}</svg>`;
const DESSINS = {
  /* une photo qu'on retouche : la voiture arrive, la tenue change, le décor s'ouvre */
  async photo(f, P) {
    const Q = 1.1, I = Object.fromEntries(await Promise.all([['rue', DECOR.rue], ['mer', DECOR.mer], ['tee', TENUE.tee + tete], ['cos', TENUE.costume + tete + LUN]].map(async ([n, d]) => [n, await image(teindre(plan8(d), P), 800 * Q, 960 * Q)]))), V = await image(teindre(VOITURE, P), 1280, 520), R = await image(teindre(ROUE, P), 220, 220);
    const scene = (c, e, T) => { c.drawImage(I.rue, -400, -480, 800, 960); if (e.g3 > 0) { c.save(); c.beginPath(); c.arc(160, 130, oC(e.g3) * 900, 0, 7); c.clip(); c.drawImage(I.mer, -400, -480, 800, 960); c.restore(); if (e.g3 < 1) { c.strokeStyle = '#fff'; c.lineWidth = 16 * (1 - e.g3); c.beginPath(); c.arc(160, 130, oC(e.g3) * 900, 0, 7); c.stroke(); } }
      const px = -400 - 172 * e.g1; c.drawImage(I.tee, px, -480, 800, 960); if (e.g2 > 0) { const y = 900 - 940 * e.g2; c.save(); c.beginPath(); c.rect(-400, -480 + y, 800, 960); c.clip(); c.drawImage(I.cos, px, -480, 800, 960); c.restore(); if (e.g2 < 1) { const g = c.createLinearGradient(0, -480 + y - 8, 0, -480 + y + 90); g.addColorStop(0, '#ffffff'); g.addColorStop(.12, voile(P.V1, .5)); g.addColorStop(1, voile(P.V1, 0)); c.fillStyle = g; c.fillRect(-400, -480 + y - 8, 800, 98); } }
      if (e.g1 > 0) { const x = -400 + 268 + (1 - e.g1) * 640, y = -480 + 712; c.save(); c.translate(x, y); c.scale(.8, .8); c.drawImage(V, 0, 0, 640, 260); [142, 498].forEach(q => { c.save(); c.translate(q, 196); c.rotate((1 - e.g1) * 12); c.drawImage(R, -55, -55, 110, 110); c.restore(); }); c.restore(); } };
    return {
      gris(w) { const o = document.createElement('canvas'); o.width = w; o.height = w * 1.2; const c = o.getContext('2d'), b = w * .026; pave(c, 0, 0, w, w * 1.2, w * .07, '#fff'); rect(c, b, b, w - 2 * b, w * 1.2 - 2 * b, w * .055); c.clip(); c.translate(w / 2, w * .6); c.scale(w / 800, w / 800); scene(c, { g1: 0, g2: 0, g3: 0 }, 0); return o; },
      etat: (T, G) => ({ g1: res(T - G[0] + .04, .8, 7), g2: io(pr(T, G[1] - .02, .6)), g3: ioC(pr(T, G[2], .75)) }),
      carte(c, w, e, T) { const k = w / 800; c.save(); rect(c, -w / 2, -w * .6, w, w * 1.2, 40); c.clip(); c.scale(k * 1.005, k * 1.005); scene(c, e, T); c.restore(); }
    };
  },
  /* le site du client, redessiné dans sa couleur : son titre, son bouton, ses trois points forts */
  async page(f, P) {
    const tt = texte(f.titre || f.nom, { s: 62, w: 640, lignes: 3, al: 'g', enc: '#FFFFFF' }), bt = texte(f.cta || 'Commencer', { s: 34, g: 600, ls: -.03, enc: P.V2, w: 300 }), ad = texte(f.url, { s: 25, g: 500, ls: -.01, enc: P.gris }), L = f.gestes.map(g => texte(g.puce, { s: 40, g: 600, ls: -.035, al: 'g', enc: P.encre, w: 470 }));
    const scene = (c, e) => { const gris = e.gris; c.fillStyle = '#fff'; c.fillRect(-400, -480, 800, 960); c.fillStyle = '#F1F0F6'; c.fillRect(-400, -480, 800, 66); [0, 1, 2].forEach(i => rond(c, -362 + i * 28, -447, 8, '#CFCBDD')); pave(c, -170, -468, 340, 42, 21, '#fff'); ecrire(c, P, ad, 9, 0, -447, { net: 1 });
      const g = c.createLinearGradient(-400, -414, 300, 40); g.addColorStop(0, gris ? '#B9B5C8' : P.V1); g.addColorStop(1, gris ? '#9C98AE' : P.V2); pave(c, -368, -386, 736, 440, 34, g); c.save(); rect(c, -368, -386, 736, 440, 34); c.clip(); c.globalAlpha = .16; rond(c, 300, 20, 230, '#fff'); rond(c, 360, -300, 110, '#fff'); c.restore(); ecrire(c, P, tt, 9, -322, -350 + 46 + tt.h / 2, { net: 1, col: '#fff' }); const w = bt.w + 76; pave(c, -322, -50, w, 78, 24, '#fff'); ecrire(c, P, bt, 9, -322 + w / 2, -11, { net: 1, col: gris ? '#9C98AE' : P.V2 });
      L.forEach((o, i) => { const k = [e.g1, e.g2, e.g3][i], y = 92 + i * 124; pave(c, -368, y, 736, 106, 28, k > 0 ? melange('#F4F3F8', P.pale, k) : '#F4F3F8'); if (k > 0 && k < 1.2) { c.save(); rect(c, -368, y, 736, 106, 28); c.clip(); c.globalAlpha = .9 * Math.max(0, 1 - k); c.fillStyle = P.V0; c.fillRect(-368, y, 736 * Math.min(1, k * 1.4), 106); c.restore(); } rond(c, -306, y + 53, 30, '#DAD7E6'); if (k > 0) { c.save(); c.translate(-306, y + 53); c.scale(k, k); rond(c, 0, 0, 30, P.V2); c.strokeStyle = '#fff'; c.lineWidth = 7.5; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-12, 1); c.lineTo(-3, 10); c.lineTo(13, -9); c.stroke(); c.restore(); } ecrire(c, P, o, 9, -248, y + 53, { net: 1, col: k > .3 ? P.encre : P.gris }); }); };
    return { gris(w) { const o = document.createElement('canvas'); o.width = w; o.height = w * 1.2; const c = o.getContext('2d'); rect(c, 0, 0, w, w * 1.2, w * .07); c.clip(); c.translate(w / 2, w * .6); c.scale(w / 800, w / 800); scene(c, { g1: 0, g2: 0, g3: 0, gris: 1 }); return o; }, etat: (T, G) => ({ g1: res(T - G[0], .6, 11), g2: res(T - G[1], .6, 11), g3: res(T - G[2], .6, 11) }), carte(c, w, e) { c.save(); rect(c, -w / 2, -w * .6, w, w * 1.2, 40); c.clip(); c.scale(w / 800, w / 800); scene(c, e); c.restore(); } };
  }
};
/* la fiche d'un client : sa marque suffit. b.film (écrit par l'IA après lecture du site) remplace ce qu'il veut, champ par champ. lignes : les 8 phrases corrigées par le client. */
const raccourcir = (s, n) => { s = coller(s || '').replace(/[.!]+$/, ''); if (s.length <= n) return s; const m = s.slice(0, n + 1).split(' '); m.pop(); while (m.length > 1 && /^(de|du|des|le|la|les|un|une|ton|ta|tes|votre|vos|et|à|en|pour|avec|sur|dans|au|aux|qui|que|ou|d|l)$/i.test(m.at(-1))) m.pop(); return m.join(' ').replace(/[,;:]$/, ''); };
const maj = s => s ? s[0].toUpperCase() + s.slice(1) : s;
function fiche(b, hook, lignes) {
  const x = b.film || {}, vous = b.tone === 'vous', nom = raccourcir(b.name || 'Mon site', 22), args = (b.args || []).map(a => maj(raccourcir(a, 24))).filter(a => a.length > 2), base = ['C’est simple', 'C’est rapide', 'C’est en ligne'], g = (args.length > 2 ? args.slice(0, 3) : base).map(a => ({ dit: a + '.', puce: raccourcir(a, 24) }));
  const f = { nom, url: b.url || '', c1: [b.c1, b.c2].filter(c => /^#[0-9a-f]{6}$/i.test(c || '')).sort((x, y) => (versLch(y)[1] > .07) - (versLch(x)[1] > .07))[0], titre: maj(b.titre || b.what || nom), cta: b.bouton || (vous ? 'Commencez' : 'Commencer'), accroche: hook, promesse: 'Et si c’était *réglé* ?', entree: `Avec ${nom}, *tout est là*.`, saisie: raccourcir(b.url, 30) || nom, gestes: g, resultat: 'Et là, *ça répond*.', retours: [['Nouvelle visite', 'Camille', 0], ['Nouveau message', 'Karim', 4], ['Nouvelle demande', 'Nadia', 2], ['Nouvelle visite', 'Hugo', 1], ['Nouvelle demande', 'Inès', 5]].map(([quoi, qui, av]) => ({ qui, quoi, av })), echos: ['Encore', 'Et encore', 'Toujours pareil', 'Encore'], fin: `${nom}. À ${vous ? 'vous' : 'toi'} *d’essayer*.`, dessin: 'page', ...x, logo: b.logo || '' };
  f.accroche = hook || x.accroche || f.accroche; f.gestes = f.gestes.map(g => ({ ...g }));
  if (lignes && lignes.length === 8) { const ph = ORDRE(f), m = (v, i) => coller(v) !== ph[i]; const [A, P, E, a, z, c, R, F] = lignes; if (m(A, 0)) f.accroche = A; if (m(P, 1)) f.promesse = P; if (m(E, 2)) f.entree = E; [a, z, c].forEach((v, i) => { if (m(v, 3 + i)) f.gestes[i] = { dit: v, puce: raccourcir(v, 24) }; }); if (m(R, 6)) f.resultat = R; if (m(F, 7)) f.fin = F; }
  return f;
}
const dire = phrases => phrases.join(' ').replace(/\u00a0/g, ' ').replace(/ ([?!:;»])/g, '$1'); /* le texte envoyé à la voix, mêmes mots que le film */
return { film, fiche, dire, accent, mots: enMots, phrases: ORDRE, palette, version: 1 };
})();
