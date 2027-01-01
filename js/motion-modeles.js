/* Mouvia · modèles de motions (01/01/2027).
   Une seule règle : tout dépend du temps T. peindre(c, T) donne toujours la même image, dans l'aperçu comme dans le fichier.
   Le client change les mots, la couleur, le logo, les photos et la voix. Le mouvement ne se touche pas.
   MVT.film(modele, fiche, format, mots) → { W, H, dur, peindre, sons, musique, … } : même forme que MVM.film, donc même fabrique. */
const MVT = (() => {
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, pr = (t, a, d) => cl((t - a) / d), TAU = Math.PI * 2;
const oE = x => x >= 1 ? 1 : 1 - 2 ** (-10 * x), oQ = x => 1 - (1 - x) ** 4, oC = x => 1 - (1 - x) ** 3, iC = x => x ** 3, iQ = x => x ** 4, ioC = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2, ioQ = x => x < .5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2, ioE = x => x <= 0 ? 0 : x >= 1 ? 1 : x < .5 ? 2 ** (20 * x - 10) / 2 : (2 - 2 ** (-20 * x + 10)) / 2;
const res = (x, z = .62, w = 14) => { if (x <= 0) return 0; if (x > 4) return 1; const d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * x) * (Math.cos(d * x) + z / Math.sqrt(1 - z * z) * Math.sin(d * x)); };
const hasard = g => () => { g = (g * 16807) % 2147483647; return g / 2147483647; };

/* ---------- couleurs (OKLCH) ---------- */
const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, gam = v => v <= .0031308 ? 12.92 * v : 1.055 * Math.max(v, 0) ** (1 / 2.4) - .055;
const versLch = h => { const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255)), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b); const A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, Z = .0259040371 * l + .7827717662 * m - .808675766 * s; return [.2104542553 * l + .793617785 * m - .0040720468 * s, Math.hypot(A, Z), Math.atan2(Z, A)]; };
const versRvb = (L, C, H) => { const a = C * Math.cos(H), b = C * Math.sin(H), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]; };
const lch = (L, C, H) => { let v; for (let k = 0; k < 30; k++) { v = versRvb(L, C, H); if (v.every(x => x > -.002 && x < 1.002)) break; C *= .94; } return '#' + v.map(x => Math.round(cl(gam(x)) * 255).toString(16).padStart(2, '0')).join(''); };
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), rgba = (h, a) => `rgba(${hx(h).join()},${a})`;

/* ---------- textes ---------- */
const jauge = document.createElement('canvas').getContext('2d');
const coller = s => String(s ?? '').replace(/'/g, '’').replace(/\s+([?!:;»])/g, '\u00a0$1').trim(), HAUT = s => coller(s).toLocaleUpperCase('fr');
const AFF = { f: '900 100px "Mouvia Affiche"', cap: .686 }, PET = { f: '600 100px "Mouvia Affiche"', cap: .686 }, SER = { f: '400 100px "Mouvia Serif"', cap: .7 }, ITA = { f: 'italic 400 100px "Mouvia Serif"', cap: .7 }, TIT = { f: '600 100px "Mouvia Titre"', cap: .72 }, TIG = { f: '700 100px "Mouvia Titre"', cap: .72 };
const police = (P, s) => P.f.replace('100px', s + 'px'), large = (P, s, t, ls = 0) => { jauge.font = police(P, 100); return (jauge.measureText(t).width + ls * 100 * Math.max(0, [...t].length - 1)) * s / 100; };
const taille = (P, t, w, max = 1e4, ls = 0) => Math.min(max, w / large(P, 1, t, ls));
/* écrit une ligne. x selon al (c, g, d), y = ligne de base. ex, ey : étirement du mot, comme une affiche imprimée */
function ligne(c, P, s, t, x, y, coul, { al = 'c', ls = 0, ex = 1, ey = 1, rot = 0 } = {}) {
  c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(ex, ey); c.font = police(P, s); c.fillStyle = coul; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; if ('letterSpacing' in c) c.letterSpacing = (ls * s) + 'px'; const w = large(P, s, t, ls); c.fillText(t, al === 'c' ? -w / 2 : al === 'd' ? -w : 0, 0); c.restore(); return w;
}
/* la ligne monte de derrière un cache : k 0 → 1 entrée, q 0 → 1 sortie */
function monte(c, P, s, t, x, y, coul, k, q = 0, o = {}) {
  if (k <= 0 || q >= 1) return; const ey = o.ey || 1, h = s * ey, w = large(P, s, t, o.ls || 0) * (o.ex || 1) + s, x0 = o.al === 'g' ? x - s / 2 : o.al === 'd' ? x - w + s / 2 : x - w / 2;
  c.save(); c.beginPath(); c.rect(x0, y - h * (o.haut || .95), w, h * ((o.haut || .95) + .24)); c.clip(); ligne(c, P, s, t, x, y + (1 - k) * h * 1.2 - q * h * 1.2, coul, { ...o, rot: 0 }); c.restore();
}
/* coupe une phrase en n lignes équilibrées */
function couper(s, n) { const m = coller(s).split(' '); if (m.length <= 1 || n < 2) return [m.join(' ')]; let best = null; const essai = (i, L) => { if (L.length === n - 1) { const R = [...L, m.slice(i).join(' ')]; const v = R.reduce((a, x, i) => a + x.length ** 2 + (x.length < 4 ? 120 : 0) + (i < R.length - 1 && /(^| )(de|du|des|le|la|les|un|une|et|à|en|pour|au|aux|ton|ta|tes|sans|plus|même|sur|avec|qui|que)$/i.test(x) ? 60 : 0), 0); if (!best || v < best.v) best = { v, R }; return; } for (let j = i + 1; j < m.length; j++) essai(j, [...L, m.slice(i, j).join(' ')]); }; n = Math.min(n, m.length); essai(0, []); return best.R; }

/* ---------- images ---------- */
const charger = src => new Promise(ok => { if (!src) return ok(null); const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => { try { const c = toile(i.naturalWidth, i.naturalHeight); c.x.drawImage(i, 0, 0); c.x.getImageData(0, 0, 1, 1); ok(c); } catch { ok(null); } }; i.onerror = () => ok(null); i.src = src; });
const toile = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); c.x = c.getContext('2d', { willReadFrequently: false }); return c; };
/* remplit un cadre sans déformer. z : zoom, px, py : point gardé au centre */
const remplir = (c, im, x, y, w, h, z = 1, px = .5, py = .5) => { const k = Math.max(w / im.width, h / im.height) * z, sw = w / k, sh = h / k, sx = cl(im.width * px - sw / 2, 0, im.width - sw), sy = cl(im.height * py - sh / 2, 0, im.height - sh); c.drawImage(im, sx, sy, sw, sh, x, y, w, h); };
const rect = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); }, pave = (c, x, y, w, h, r, f) => { c.fillStyle = f; rect(c, x, y, w, h, r); c.fill(); };
/* une photo trop sombre ou terne remonte au même niveau que les autres */
const eclairer = im => { const p = toile(40, 40); p.x.drawImage(im, 0, 0, 40, 40); const d = p.x.getImageData(0, 0, 40, 40).data; let s = 0, n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { s += .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]; n++; } const m = s / (n || 1); return `brightness(${cl(158 / m, 1, 1.35).toFixed(2)}) saturate(1.12)`; };
const flouter = (im, f, k = .25) => { const c = toile(im.width * k, im.height * k); c.x.filter = `blur(${f * k}px)`; c.x.drawImage(im, 0, 0, c.width, c.height); return c; };
const polices = () => document.fonts ? Promise.all([AFF, PET, SER, ITA, TIT, TIG].map(P => document.fonts.load(P.f, 'Aé').catch(() => {}))) : null;
const MODELES = {};
/* la voix : une phrase par scène. f.dit = les phrases dans l'ordre. mots = les mots minutés par le serveur [{ w, t, f }], sinon le temps est estimé. */
const enMots = s => coller(s).split(' ').filter(Boolean);
function minuter(dit, mots) {
  if (!dit) return null; const N = dit.map(enMots), total = N.reduce((a, b) => a + b.length, 0), M = (mots || []).filter(m => m.f >= m.t);
  if (!M.length) return { vrai: false, P: N.map(m => { let t = 0; const q = m.map(w => { const d = .13 + .052 * w.length + (/[.,?!]$/.test(w) ? .12 : 0), o = { t, f: t + d }; t += d; return o; }); return { a: 0, z: t, dur: t, q }; }) };
  /* si le serveur ne découpe pas les mots comme nous, on retombe sur nos phrases au nombre de lettres */
  let L = M; if (M.length !== total) { const n = x => x.replace(/[^\p{L}\p{N}]/gu, '').length || 1, pas = []; let k = 0; M.forEach(m => { pas.push([k, m]); k += n(m.w || ''); }); const tous = N.flat(), lt = tous.reduce((a, w) => a + n(w), 0); let c = 0; L = tous.map(w => { const a = c / lt * k; c += n(w); const z = c / lt * k, q = pas.filter(([x]) => x <= a + .5).at(-1)[1], e = pas.filter(([x]) => x < z - .5).at(-1)?.[1] || q; return { t: q.t, f: Math.max(q.f, e.f) }; }); }
  let i = 0; return { vrai: true, P: N.map(m => { const g = L.slice(i, i += m.length), a = g[0].t, z = g.at(-1).f; return { a, z, dur: z - a, q: g.map(x => ({ t: x.t - a, f: x.f - a })) }; }) };
}
/* durée d'une scène : la durée prévue, ou plus si la phrase est longue, toujours en nombre entier de temps */
const cadence = (V, G) => { const seg = []; return { seg, duree: (i, prevu, t0, av = .15, ap = .3) => { const p = V && V.P[i]; if (!p) return prevu; seg.push({ de: p.a, a: p.z, t: t0 + av }); return Math.max(prevu, Math.ceil((av + p.dur + ap) / G - .02) * G); } }; };
/* un logo prêt à poser : entier dans un carré blanc arrondi, ou sur la couleur s'il est blanc */
const poserLogo = (c, im, x, y, t, coul) => { if (!im) return; if (!im.clair) { const p = toile(20, 20); p.x.drawImage(im, 0, 0, 20, 20); const d = p.x.getImageData(0, 0, 20, 20).data; let s = 0, n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 60) { s += .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]; n++; } im.clair = n && s / n > 225 ? 1 : 2; im.plein = n > 380; } const m = im.plein ? 0 : t * .16, k = Math.min((t - 2 * m) / im.width, (t - 2 * m) / im.height); c.save(); rect(c, x, y, t, t, t * .24); c.clip(); c.fillStyle = im.clair === 1 && !im.plein ? coul : '#fff'; c.fillRect(x, y, t, t); c.drawImage(im, x + t / 2 - im.width * k / 2, y + t / 2 - im.height * k / 2, im.width * k, im.height * k); c.restore(); };

/* =====================================================================================
   1. « L'affiche » : aplats de couleur, lettres énormes, le produit est le héros.
   fiche : { nom, url, c1, infos: [gauche, droite], accroche: 'mot|mot', promesse: 'a|b|c', plats: [{ nom, photo }], partage: 'a|b', services: [..], cta } */
/* quatre aplats tirés de la couleur de la marque : a la marque, b le papier, c la couleur amie, d le sombre, t le texte posé sur d */
const aplats = c1 => { const [L0, C0, H0] = versLch(c1); return C0 < .035 ? { a: '#171614', b: '#F6F1E7', c: '#D9D2C4', d: '#3A352E' } : L0 > .74 ? { a: lch(cl(L0, .74, .88), C0, H0), b: '#17130A', c: '#FBF6EA', d: lch(.3, .06, H0), t: '#FBF6EA' } : { a: lch(cl(L0, .4, .66), C0, H0), b: lch(.965, .03, 1.45), c: lch(.88, .075, H0 + .9), d: lch(.27, Math.min(.1, C0), H0 - .3) }; };
MODELES.affiche = async function (f, format, V) {
  const haut = format !== 'paysage', W = haut ? 1080 : 1920, H = haut ? 1920 : 1080, CX = W / 2, CY = H / 2, M = Math.min(W, H), G = .5, S = [], son = (t, n, g = 1) => S.push([t, n, g]);
  const [L0, C0, H0] = versLch(f.c1), neutre = C0 < .035, K = f.couleurs || aplats(f.c1), R = cadence(V, G);
  const PH = await Promise.all(f.plats.map(p => charger(p.photo)));
  /* chaque plat devient un disque net, ombre comprise, prêt à tourner */
  const R0 = 620, pastille = im => { const c = toile(R0 * 2, R0 * 2), e = c.x; e.beginPath(); e.arc(R0, R0, R0, 0, 7); e.fillStyle = K.b; e.fill(); e.beginPath(); e.arc(R0, R0, R0 * .955, 0, 7); e.clip(); e.filter = eclairer(im); remplir(e, im, 0, 0, R0 * 2, R0 * 2, 1.02, .5, .36); return c; };
  /* p.forme : 'rond' (déjà rond et détouré), 'objet' (détouré, n'importe quelle forme), sinon la photo devient une pastille ronde */
  const droit = f.plats.map(p => p.forme !== 'rond'), disque = PH.map((im, i) => { const p = f.plats[i]; if (!im) return toile(R0 * 2, R0 * 2); if (!p.forme) return pastille(im); const c = toile(R0 * 2, R0 * 2); c.x.filter = eclairer(im); if (p.forme === 'rond') c.x.drawImage(im, 0, 0, c.width, c.height); else { const k = R0 * 2 * .97 / Math.hypot(im.width, im.height) * 1.12; c.x.drawImage(im, R0 - im.width * k / 2, R0 - im.height * k / 2, im.width * k, im.height * k); } return c; }), coupe = f.plats[0].forme === 'rond' ? disque[0] : pastille(PH.find((im, i) => im && !f.plats[i].forme) || (await charger(f.plats[0].entiere)) || PH[0]), ombreD = (() => { const c = toile(400, 400), g = c.x.createRadialGradient(200, 200, 120, 200, 200, 200); g.addColorStop(0, 'rgba(20,6,0,.5)'); g.addColorStop(.35, 'rgba(20,6,0,.34)'); g.addColorStop(1, 'rgba(20,6,0,0)'); c.x.fillStyle = g; c.x.fillRect(0, 0, 400, 400); return c; })();
  /* un objet détouré garde l'ombre de sa propre forme */
  const ombres = disque.map((d, i) => { if (!PH[i] || !['rond', 'objet'].includes(f.plats[i].forme) || f.plats[i].forme === 'rond') return null; const o = toile(360, 360), e = o.x; e.filter = 'blur(13px)'; e.drawImage(d, 30, 30, 300, 300); e.filter = 'none'; e.globalCompositeOperation = 'source-in'; e.fillStyle = 'rgba(20,8,0,.5)'; e.fillRect(0, 0, 360, 360); return o; });
  const plat = (c, i, x, y, r, a, om = 1) => { if (r <= 1) return; const so = ombres[i % disque.length]; if (om && so) { c.save(); c.translate(x + r * .03, y + r * .09); c.rotate(a); c.drawImage(so, -r * 1.2, -r * 1.2, r * 2.4, r * 2.4); c.restore(); } else if (om) { c.save(); c.globalAlpha *= om; const q = r * 1.3; c.drawImage(ombreD, x - q + r * .05, y - q + r * .14, q * 2, q * 2); c.restore(); } c.save(); c.translate(x, y); c.rotate(a); c.drawImage(disque[i % disque.length], -r, -r, r * 2, r * 2); c.restore(); };
  const A = HAUT(f.accroche).split('|'), P = HAUT(f.promesse).split('|'), Q = HAUT(f.partage).split('|');
  /* un mot étiré pour remplir exactement une boîte */
  const bloc = (c, t, x, y, w, h, coul, o = {}) => { const s = taille(AFF, t, w, 1e4, -.03), ey = h / (s * AFF.cap); ligne(c, AFF, s, t, x + w / 2, y + h, coul, { ls: -.03, ey, ...o }); };
  const fond = (c, k) => { c.fillStyle = k; c.fillRect(0, 0, W, H); }, mg = M * .055;

  /* 0 – 2 s : un mot par temps, chacun remplit l'écran */
  const nA = A.map(m => enMots(m).length), t1 = R.duree(0, A.length * G * (V ? 1 : 1.5), 0, .1, .3), tA = A.map((_, i) => { if (!V) return i * G * 1.5; const k = nA.slice(0, i).reduce((a, b) => a + b, 0), q = V.P[0].q[k]; return i ? Math.max(i * .3, .1 + (q ? q.t : t1 * i / A.length) - .07) : 0; }), rp = M * (haut ? .47 : .46), t2 = t1 + 1.5;
  A.forEach((_, i) => { son(tA[i], 'basse', .9); son(tA[i], 'pop', .7); });
  function s1(c, T) {
    fond(c, K.a);
    A.forEach((m, i) => { const t0 = tA[i], d = (tA[i + 1] ?? t1) - t0, u = T - t0; if (u < 0 || (i < A.length - 1 && T >= t0 + d + .22)) return;
      const k = res(u + .06, .72, 17), out = i < A.length - 1 ? ioE(pr(T, t0 + d - .06, .28)) : 0, e = 1 + .05 * u, h = (H - 2 * mg) * (.35 + .65 * k) * e;
      c.save(); if (i) { const v = ioE(pr(T, t0 - .06, .28)); c.beginPath(); c.rect(0, H * (1 - v), W, H); c.clip(); c.fillStyle = i % 2 ? K.b : K.a; c.fillRect(0, 0, W, H); }
      const co = i % 2 ? K.a : K.b, nat = taille(AFF, m, W - 2 * mg, 1e4, -.03) * AFF.cap, n = Math.max(1, Math.round((H - mg) / (nat * (V ? 1.95 : 1.45) + mg * .6)));
      if (n < 2) bloc(c, m, mg, (i % 2 ? H - mg - h : mg) - out * H * .25, W - 2 * mg, h, co);
      else { const e0 = mg * .6, hl = (H - 2 * mg - e0 * (n - 1)) / n; for (let j = 0; j < n; j++) { const q = res(u + .06 - j * .055, .7, 15); if (q > 0) bloc(c, m, mg, mg + j * (hl + e0) + (1 - q) * hl * .5 - out * H * .25, W - 2 * mg, hl * q, co); } }
      c.restore(); });
  }
  /* 2 – 3,5 s : le plat roule à travers l'écran et tire la couleur suivante derrière lui */
  son(t1 - .12, 'whoosh', 1);
  const tP = t1 + .55, t3 = t1 + R.duree(1, Math.ceil((tP - t1 + P.length * .14 + 1.3) / G) * G, t1, .4, .35);
  const LP = P.length, nh = haut ? Math.ceil(LP / 2) : LP, accP = t => /[ÀÂÉÈÊËÎÏÔÙÛÇ]/.test(t), eP = mg * (accP(P.slice(1).join('')) ? 1 : .55), aP = haut && accP(P[0]) ? mg * .7 : 0, hP0 = haut ? Math.min(250, (H - 2 * rp - mg * 3.4 - aP - eP * Math.max(0, nh - 1)) / (nh + (LP > nh ? 1 : 0))) : (H - 2.4 * mg - eP * (LP - 1)) / LP;
  const hLim = Math.min(hP0, 2.3 * Math.min(...P.map(m => taille(AFF, m, haut ? W - 2 * mg : W * .44, 1e4, -.03) * AFF.cap))), hP = hLim, hautP = LP * hP + (LP - 1) * eP;
  const yPl = haut ? ((mg * 1.3 + aP + nh * hP + (nh - 1) * eP) + (H - mg * 1.3 - (LP - nh) * hP - Math.max(0, LP - nh - 1) * eP)) / 2 : CY;
  function s2(c, T) {
    const k = ioC(pr(T, t1 - .15, 1)), dist = (haut ? W : W) + rp * 2.4, XP = haut ? CX : W * .73, x = -rp * 1.2 + k * (XP + rp * 1.2), fin = ioQ(pr(T, t3 - .32, .5)), r = mix(rp, M * 1.15, fin), pl = droit[0];
    c.save(); c.beginPath(); c.rect(-10, 0, x + 10 + (k > .5 ? (k - .5) * 2 * W : 0), H); c.clip(); fond(c, K.c);
    const wt = haut ? W - 2 * mg : W * .44; P.forEach((m, i) => { const q = res(T - tP - i * .14, .72, 13); if (q <= 0) return; const hq = hP * (.08 + .92 * q), bas = haut && i >= nh, y = haut ? (bas ? H - mg * 1.3 - (LP - i) * hP - (LP - 1 - i) * eP : mg * 1.3 + aP + i * (hP + eP))   : (H - hautP) / 2 + mg * .1 + i * (hP + eP); bloc(c, m, mg, bas ? y + hP - hq : y, wt, hq, K.d); });
    c.restore();
    plat(c, 0, mix(x, CX, fin), mix(yPl, CY, fin) + Math.sin(k * Math.PI) * -M * .05, r, pl ? (x - XP) / rp * (x < XP ? 1 : 0) + .05 * Math.sin((T - t1) * 1.6) : (x - XP) / rp + T * .12 + fin * 1.2, 1);
  }
  P.forEach((_, i) => son(tP + i * .14, 'tic', .9)); son(t3 - .3, 'whoosh', .9);
  /* les plats : un cercle de couleur s'ouvre, le nom tourne autour comme une étiquette */
  const tb = [t3]; f.plats.forEach((_, i) => tb.push(tb[i] + R.duree(2 + i, 2 * G, tb[i], .1, .2))); const F3 = [[K.d, K.c, K.b], [K.a, K.b, K.c], [K.c, K.d, K.a]], t4 = tb.at(-1);
  const anneau = (c, t, r, a, s, coul) => { const u = HAUT(t) + '  •  '; let n = Math.max(1, Math.round(TAU * r / large(AFF, s, u, -.01))), txt = [...u.repeat(n)], tot = large(AFF, s, u.repeat(n)), ang = a; c.font = police(AFF, s); c.fillStyle = coul; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; if ('letterSpacing' in c) c.letterSpacing = '0px'; for (const l of txt) { const w = large(AFF, s, l) / tot * TAU; c.save(); c.rotate(ang + w / 2); c.translate(0, -r); c.fillText(l, 0, 0); c.restore(); ang += w; } };
  function s3(c, T) {
    f.plats.forEach((p, i) => { const t0 = tb[i], dP = tb[i + 1] - t0, u = T - t0; if (u < -.02 || (i < f.plats.length - 1 && u > dP + .5)) return; const [fo, te] = F3[i % 3], k = oE(pr(u, -.02, .75)), sens = i % 2 ? -1 : 1, e = res(u - .02, .62, 11), rr = M * (haut ? .36 : .335), D = Math.hypot(W, H) / 2;
      c.save(); c.beginPath(); c.arc(CX, CY, D * k, 0, 7); c.clip(); fond(c, fo); c.translate(CX, CY);
      const tourne = sens * (T * .32 + 2.2 * (1 - oQ(pr(u, 0, 1)))), s = M * (haut ? .092 : .115), pas = s * 1.02;
      for (let j = 0; j < (haut ? 9 : 7); j++) { const q = res(u - .05, .75, 11), al = pr(u, .1 + j * .045, .12); if (al <= 0) continue; const r = rr + M * (haut ? .032 : .045) + j * pas; c.globalAlpha = al; anneau(c, p.nom, r * (.6 + .4 * q), (j % 2 ? -1 : 1) * tourne + j * .7, s, te); } c.globalAlpha = 1;
      plat(c, i, 0, 0, rr * (.2 + .8 * e), sens * (-2.4 * (1 - oQ(pr(u, 0, .9))) + (droit[i] ? .05 * Math.sin(u * 2) : u * .35)), 1); c.restore(); });
  }
  f.plats.forEach((_, i) => { son(tb[i], 'basse', .8); son(tb[i] - .1, 'whoosh', .55); son(tb[i] + .04, 'pop', .8); });
  /* le partage : les parts s'écartent, la phrase apparaît au milieu */
  const nP = f.plats.length, t5 = t4 + R.duree(2 + nP, 4 * G, t4, .4), NP = 8;
  function s4(c, T) {
    const u = T - t4, k = oE(pr(u, -.02, .6)), D = Math.hypot(W, H) / 2; c.save(); c.beginPath(); c.arc(CX, CY, D * k, 0, 7); c.clip(); fond(c, K.b);
    const e = res(u - .42, .58, 9), fin = iC(pr(T, t5 - .42, .42)), r = M * (haut ? .5 : .47), rot = haut ? -.9 * (1 - oQ(pr(u, 0, .42))) + u * .012 : (droit[0] ? 0 : u * .16 + .2) - .9 * (1 - oQ(pr(u, 0, .8)));
    const ec = (haut ? M * .36 : M * .36) * e + fin * H;
    /* la phrase */
    { const wq = haut ? W - 2 * mg : W * .36, tot = haut ? H * .31 : M * .4, e = M * .025, L = Q.map(m => taille(AFF, m, wq, 1e4, -.03) * AFF.cap), kh = Math.min(1.9, (tot - e * (Q.length - 1)) / L.reduce((a, b) => a + b, 0)), ht = L.reduce((a, b) => a + b * kh, 0) + e * (Q.length - 1); let y = CY - ht / 2; Q.forEach((m, i) => { const q = res(u - .46 - i * .1, .6, 13), h = L[i] * kh; if (q > 0) { c.save(); c.translate(CX, y + h / 2); c.scale(q * (1 - fin), q * (1 - fin)); bloc(c, m, -wq / 2, -h / 2, wq, h, K.a); c.restore(); } y += h + e; }); }
    for (let i = 0; i < NP; i++) { const a = rot + (i + .5) * TAU / NP, sg = Math.sin(a) > 0 ? 1 : -1, x = CX + Math.cos(a) * (haut ? M * .07 * e : ec * 1.5), y = CY + (haut ? sg * (H * .2 * e + fin * H * .6) + Math.sin(a) * M * .05 * e : Math.sin(a) * ec), da = TAU / NP / 2; c.save(); c.translate(x, y); c.rotate(rot + e * .1 * (i % 2 ? 1 : -1)); c.beginPath(); c.moveTo(0, 0); const m = (i + .5) * TAU / NP; c.arc(0, 0, r * 1.02, m - da - .004, m + da + .004); c.closePath(); c.clip(); c.drawImage(coupe, -r, -r, r * 2, r * 2); c.restore(); }
    c.restore();
  }
  son(t4, 'whoosh', .6); son(t4 + .42, 'impact', .55); son(t4 + .5, 'pop', .9);
  /* les services : des bandes qui filent, les plats roulent entre les mots */
  const sv = f.services, t6 = t5 + 4 * G, nb = haut ? 7 : 5;
  function s5(c, T) {
    const u = T - t5, hb = H / nb, cs = [[K.a, K.b], [K.b, K.a], [K.c, K.d], [K.d, K.c]], fin = pr(T, t6 - .1, .5);
    for (let j = 0; j < nb; j++) { const q = oE(pr(u, -.3 + Math.abs(j - (nb - 1) / 2) * .05, .6)), g = j % 2 ? 1 : -1; if (q <= 0) continue; const [fo, te] = cs[j % 4], t = HAUT(sv[j % sv.length]), s = hb * .92, w = large(AFF, s, t, -.03), r = hb * .43, pas = w + r * 2 + hb * .5; c.save(); c.translate(g * W * (1 - q), 0); c.beginPath(); c.rect(-2, j * hb - 1, W + 4, hb + 2); c.clip(); c.fillStyle = fo; c.fillRect(-2, j * hb - 1, W + 4, hb + 2);
      const v = (u * 330 + 900 * oQ(pr(u, 0, 1.1))) * g; let x = ((v + j * 260) % pas + pas) % pas - pas; for (; x < W + pas; x += pas) { ligne(c, AFF, s, t, x, j * hb + hb * .5 + s * .343, te, { ls: -.03, al: 'g' }); plat(c, j % disque.length, x + w + r + hb * .25, j * hb + hb / 2, r, (x + w) / r, 0); } c.restore(); }
  }
  for (let j = 0; j < 4; j++) son(t5 - .05 + j * .05, 'whoosh', .35); son(t5, 'basse', .8);
  /* la fin : l'affiche, le plat se lève comme un soleil */
  const D = t6 + R.duree(3 + nP, 4, t6, .35, 1), N = HAUT(f.nom).split('|'), logo = await charger(f.logo);
  function s6(c, T) {
    const u = T - t6, k = ioE(pr(u, -.24, .5)); if (k <= 0) return; c.save(); c.beginPath(); c.rect(0, H * (1 - k), W, H * k + 2); c.clip(); fond(c, K.a);
    const e = res(u - .05, .72, 7.5), pd = droit[0], r = pd ? M * .41 : haut ? W * .66 : H * .68, px = haut ? CX : W * (pd ? .74 : .835), py = haut ? (pd ? H - r - M * .05 : H * 1.02) : CY;
    plat(c, 0, px + (haut ? 0 : (1 - e) * W * .5), py + (haut ? (1 - e) * r * 1.5 : 0), r, -1.6 * (1 - oQ(pr(u, 0, 1.4))) + (droit[0] ? .02 * Math.sin(u * 1.5) : u * .13), 1);
    const wn = haut ? W - 2 * mg : W * .42, hn = Math.min(haut ? (N.length > 1 ? 300 : 430) : (N.length > 1 ? 250 : 420), 2.4 * Math.min(...N.map(m => taille(AFF, m, wn, 1e4, -.03) * AFF.cap))), y0 = haut ? H * .088 : H * .17, x0 = mg;
    N.forEach((m, i) => { const q = res(u - .1 - i * .12, .7, 12); if (q <= 0) return; const s = taille(AFF, m, wn, 1e4, -.03), h = hn * (.1 + .9 * q); c.save(); bloc(c, m, x0, y0 + i * (hn + mg * .55), wn, h, K.b); c.restore(); });
    const yb = y0 + N.length * (hn + mg * .55) + (haut ? 26 : 30), q = res(u - .62, .6, 12), t = coller(f.cta), sb = Math.min(haut ? 44 : 40, taille(AFF, t, wn * .88)), wb = large(AFF, sb, t) + sb * 1.9, hb = sb * 2.25, xb = haut ? CX : x0 + wb / 2, pouls = 1 + .035 * Math.exp(-((u - 2.05) % 1) * 7) * (u > 2.05 ? 1 : 0);
    if (q > 0) { c.save(); c.translate(xb, yb + hb / 2); c.scale(q * pouls, q * pouls); pave(c, -wb / 2, -hb / 2, wb, hb, hb / 2, K.d); ligne(c, AFF, sb, t, 0, sb * .34, K.t || K.b); c.restore(); }
    const o = oE(pr(u, .5, .6)), si = haut ? 32 : 30, yi = haut ? H * .058 : H * .1; (f.infos || []).slice(0, 2).forEach((t, i) => monte(c, PET, si, coller(t), i ? x0 + wn : x0, yi, K.b, o, 0, { al: i ? 'd' : 'g' })); if (logo && q > 0) { const t = hb * 1.05; c.save(); c.globalAlpha = cl(q); poserLogo(c, logo, haut ? xb + wb / 2 + 22 : xb + wb / 2 + 20, yb - (t - hb) / 2, t, K.d); c.restore(); } c.restore();
  }
  son(t6 - .2, 'whoosh', .9); son(t6 + .02, 'impact', .8); N.forEach((_, i) => son(t6 + .1 + i * .12, 'basse', .6)); son(t6 + .62, 'pop', .9); son(t6 + .66, 'ding', .5);
  function peindre(c, T) {
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; if (T < t1 + .9) s1(c, T); if (T >= t1 - .15 && T < t3 + .8) s2(c, T); if (T >= t3 - .02 && T < t4 + .7) s3(c, T); if (T >= t4 - .02 && T < t5 + .6) s4(c, T); if (T >= t5 - .32 && T < t6 + .4) s5(c, T); s6(c, T);
  }
  return { W, H, dur: D, peindre, sons: S, segments: R.seg, musique: { piste: 'affiche' }, reperes: { t1, t3, t4, t5, t6 }, affiche: t6 + 2 };
};
/* =====================================================================================
   2. « Le magazine » : beaucoup de blanc, la photo commande, le nom passe derrière la personne.
   fiche : { nom, url, c1, accroche: 'a|b', heros: [{ photo, detour }], photos: [..], points: [..3], geant: 'mot|mot', signature, infos: [g, d] } */
MODELES.magazine = async function (f, format, V) {
  const haut = format !== 'paysage', W = haut ? 1080 : 1920, H = haut ? 1920 : 1080, CX = W / 2, CY = H / 2, M = Math.min(W, H), G = .6, S = [], son = (t, n, g = 1) => S.push([t, n, g]);
  const PAP = '#F4F1EB', ENC = '#141210', BL = '#FFFFFF', [L0, C0, H0] = versLch(f.c1), vifC = L0 > .78 && C0 > .1, CH = C0 < .035 ? '#1B1916' : vifC ? f.c1 : lch(cl(L0, .3, .5), C0, H0), SCH = vifC ? '#141210' : '#F4F1EB', mg = M * .05, R = cadence(V, G), logo = await charger(f.logo);
  const heros = (await Promise.all(f.heros.map(async h => ({ p: await charger(h.photo), d: await charger(h.detour), y: (haut ? h.y : h.yl) ?? h.y ?? .42 })))).filter(h => h.p), rat = h => Math.abs(Math.log((h.p.width / h.p.height) / (W / H)));
  const parForme = [...heros].sort((a, b) => rat(a) - rat(b)), h1 = parForme[0], h2 = parForme[1] || h1, hS = heros[f.seul ?? 0] || h1, PHO = (await Promise.all(f.photos.map(charger))).filter(Boolean);
  const fond = (c, k) => { c.fillStyle = k; c.fillRect(0, 0, W, H); }, ac = coller(f.accroche).split('|'), nom = HAUT(f.nom), pt = f.points.map(coller), sig = coller(f.signature), inf = f.infos.map(coller), gea = coller(f.geant).split('|');
  const si = M * .026, coins = (c, k, T, t0, a = inf[0], b = inf[1]) => { const q = oE(pr(T, t0, .8)); monte(c, PET, si, a, mg, mg + si * .7, k, q, 0, { al: 'g' }); monte(c, PET, si, b, W - mg, mg + si * .7, k, oE(pr(T, t0 + .08, .8)), 0, { al: 'd' }); };
  /* le nom, lettre après lettre, derrière un cache */
  const sN = taille(AFF, nom, W - 2 * mg, 1e4, -.045), cN = sN * AFF.cap;
  const grandNom = (c, T, t0, y, coul, t1 = 1e9, ey = 1) => { const L = [...nom]; let x = mg; L.forEach((l, i) => { const w = large(AFF, sN, l), q = oE(pr(T, t0 + i * .045, .9)), o = iQ(pr(T, t1 + i * .02, .4)); if (q > 0 && o < 1) { c.save(); c.beginPath(); c.rect(x - sN, y - cN * ey * 1.22, w + sN * 2, cN * ey * 1.25); c.clip(); ligne(c, AFF, sN, l, x, y + (1 - q) * cN * ey * 1.3 - o * cN * ey * 1.3, coul, { al: 'g', ey }); c.restore(); } x += w + (L[i + 1] ? large(AFF, sN, l + L[i + 1]) - w - large(AFF, sN, L[i + 1]) : 0) - .045 * sN; }); };
  /* photo plein cadre et son détourage, même cadrage au pixel près */
  const cadre = (c, h, im, z, x = 0, y = 0, w = W, ht = H) => { if (im) remplir(c, im, x, y, w, ht, z, h.x ?? .5, h.y); };
  /* la personne reste au milieu du cadre : on suit le détourage, côté visage */
  for (const h of heros) if (h.d && h.x == null) { const p = toile(40, 60), a = (p.x.drawImage(h.d, 0, 0, 40, 60), p.x.getImageData(0, 0, 40, 60).data); let y0 = 0, n = 0, g0 = 40, d0 = 0; for (let y = 0; y < 60; y++) { let l = 0; for (let x = 0; x < 40; x++) if (a[(y * 40 + x) * 4 + 3] > 128) l++; if (l > 3) { y0 = y; break; } } for (let y = y0; y < Math.min(60, y0 + 24); y++) for (let x = 0; x < 40; x++) if (a[(y * 40 + x) * 4 + 3] > 128) { g0 = Math.min(g0, x); d0 = Math.max(d0, x + 1); n++; } if (n) h.x = mix(.5, (g0 + d0) / 80, .8); }
  /* le nom passe derrière seulement s'il reste lisible. Sinon il vient devant, en bas. */
  const eyN = haut ? 2.1 : 1.15, derriere = (() => { if (!h1?.d) return false; const p = toile(W / 10, H / 10); p.x.scale(.1, .1); cadre(p.x, h1, h1.d, 1.1); const y = haut ? H * .285 : H * .36, ht = cN * eyN, d = p.x.getImageData(mg / 10, (y - ht) / 10, (W - 2 * mg) / 10, ht / 10).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 128) n++; return n * 4 / d.length < .46; })();

  /* 0 – 2,7 : deux lignes, une fenêtre s'ouvre au milieu, puis la photo prend tout */
  const t2 = R.duree(0, 4 * G, 0, .2, .2), nbF = Math.max(5, Math.min(9, Math.round(t2 / G) + 1)), demi = Math.ceil(ac.length / 2), sA = Math.min(haut && ac.length > 2 ? 190 : 1e4, !haut && ac.length > 2 ? 130 : 1e4, ...ac.map(l => taille(ITA, l, W * .86, haut ? 250 : 215, -.02))), fw = haut ? W * .56 : W * .3, fh = haut ? H * .36 : H * .4;
  function s1(c, T0) {
    const T = T0 + .3 * (1 - T0 / t2); fond(c, PAP); const o = oE(pr(T, .25, .95)), z = ioE(pr(T, t2 - .55, .85)), w = mix(fw * (.25 + .75 * o), W, z), h = mix(fh * o, H, z), x = CX - w / 2, y = CY - h / 2;
    /* moitié des lignes au-dessus de la fenêtre, moitié dessous */
    const mots = k => ac.forEach((l, i) => { const bas = i >= demi, j = bas ? i - demi : demi - 1 - i, x = bas ? W - (haut ? mg : mg * 1.4) : haut ? mg : mg * 1.4, y = bas ? CY + fh / 2 + sA * (.86 + j * .92) : haut ? CY - fh / 2 - sA * (.32 + j * .92) : mg * 1.9 + sA * (.78 + (demi - 1 - j) * .92); monte(c, ITA, sA, l, x, y, k, oE(pr(T, i * .18, .9)), iQ(pr(T, t2 - .02 + i * .03, .25)), { ls: -.02, al: bas ? 'd' : 'g' }); });
    mots(ENC); coins(c, ENC, T, .1);
    if (h > 1) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); const i = Math.floor(pr(T, .55, t2 - .55 - .55) * nbF), im = i >= nbF - 1 || !PHO.length ? null : PHO[i % PHO.length], zz = 1.22 - .2 * oQ(pr(T, .25, t2)); if (im) remplir(c, im, x, y, w, h, zz, .5, .4); else remplir(c, h1.p, x, y, w, h, mix(1.12, 1.08, z), h1.x ?? .5, h1.y); mots(BL); c.restore(); }
  }
  son(.02, 'whoosh', .35); for (let i = 1; i < nbF; i++) son(.55 + i * (t2 - 1.1) / nbF, 'clic', .9); son(t2 - .5, 'whoosh', .9);
  /* 2,7 – 5,1 : le nom passe derrière la personne */
  const t3 = t2 + R.duree(1, 4 * G, t2, .25);
  function s2(c, T) {
    const u = T - t2, z = 1.08 + .07 * u / 2.4 + .0; cadre(c, h1, h1.p, z); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, derriere ? 'rgba(10,8,6,.46)' : 'rgba(10,8,6,.2)'); g.addColorStop(.38, 'rgba(10,8,6,0)'); g.addColorStop(.7, 'rgba(10,8,6,0)'); g.addColorStop(1, 'rgba(10,8,6,.4)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (derriere) { grandNom(c, T, t2 + .12, haut ? H * .285 : H * .36, BL, 1e9, eyN); cadre(c, h1, h1.d, z); } else grandNom(c, T, t2 + .12, H - mg * 1.1 - M * .15, BL, 1e9, eyN); coins(c, BL, T, t2 + .1);
    monte(c, ITA, taille(ITA, sig, W - 2 * mg, M * .1, -.015), sig, mg, H - mg * 1.1, BL, oE(pr(T, t2 + .75, .9)), 0, { ls: -.015, al: 'g' });
  }
  son(t2 + .15, 'basse', .7); son(t2 + .75, 'tic', .6);
  /* 5,1 – 7,5 : les volets */
  const t4 = t3 + R.duree(2, 4 * G, t3, .3), NV = haut ? 4 : 6;
  const volets = (c, T, t0, dessin) => { for (let i = 0; i < NV; i++) { const q = ioE(pr(T, t0 - .32 + i * .055, .72)); if (q <= 0) continue; const w = W / NV, s = i % 2 ? 1 : -1; c.save(); c.beginPath(); c.rect(i * w - .5, 0, w + 1, H); c.clip(); c.translate(0, s * (1 - q) * H); c.beginPath(); c.rect(0, 0, W, H); c.clip(); dessin(); c.restore(); } };
  function s3(c, T) {
    const u = T - t3, dessin = () => { const z = 1.2 - .1 * oC(pr(u, -.3, 2.8)); cadre(c, h2, h2.p, z); c.fillStyle = 'rgba(12,9,7,.16)'; c.fillRect(0, 0, W, H); };
    volets(c, T, t3, dessin); if (u < .1) return; coins(c, BL, T, t3 + .2, inf[0], '01'); const L = couper(pt[0], 2), s = Math.min(...L.map(l => taille(ITA, l, haut ? W * .9 : W * .5, haut ? 250 : 260, -.02))); L.forEach((l, i) => monte(c, ITA, s, l, mg, H - mg * 1.4 - (L.length - 1 - i) * s * .88, BL, oE(pr(T, t3 + .3 + i * .1, .9)), 0, { ls: -.02, al: 'g' }));
  }
  for (let i = 0; i < 4; i++) son(t3 - .3 + i * .055, 'whoosh', .4); son(t3 + .12, 'basse', .7);
  /* 7,5 – 10,5 : la planche contact glisse d'un cran par temps, l'image bouge dans son cadre */
  const d1 = R.duree(3, 2 * G, t4, .15, .2), d2 = R.duree(4, 2 * G, t4 + d1, .1), t5 = t4 + d1 + d2, cw = haut ? W * .66 : W * .3, ch = haut ? cw * 1.36 : H * .6, es = M * .045, pas = cw + es, LC = [...PHO, h1.p, ...PHO, h2.p], crans = [...Array(Math.round((d1 + d2) / G) - 1)].map((_, i) => i + 1);
  function s4(c, T) {
    const u = T - t4, e = ioE(pr(u, -.3, .6)); if (e <= 0) return; c.save(); c.beginPath(); c.rect(0, H * (1 - e), W, H); c.clip(); fond(c, PAP); coins(c, ENC, T, t4 + .05, inf[0], inf[1]);
    const av = crans.reduce((a, k, i) => a + ioE(pr(u, k * G - .3, .6)), 0), yc = haut ? H * .435 : H * .425, x0 = haut ? CX - cw / 2 : mg;
    for (let i = -1; i < 9 + crans.length; i++) { const x = x0 + (i - av) * pas + (1 - oE(pr(u, -.2, 1))) * W * .5; if (x > W || x + cw < 0) continue; const im = LC[(i + LC.length) % LC.length], v = (x + cw / 2 - CX) / W; c.save(); c.beginPath(); c.rect(x, yc - ch / 2, cw, ch); c.clip(); remplir(c, im, x, yc - ch / 2, cw, ch, 1.18, .5 + v * .16, .4); c.restore(); monte(c, PET, si, String(i + 2).padStart(2, '0'), x, yc + ch / 2 + si * 1.9, ENC, oE(pr(u, .05, .6)), 0, { al: 'g' }); }
    const s = haut ? M * .145 : M * .135, y = haut ? H * .9 : H * .945; pt.slice(1, 3).forEach((p, i) => { const a = t4 + .15 + i * d1, z = t4 + .15 + (i + 1) * d1; monte(c, ITA, Math.min(s, taille(ITA, p, W - 2 * mg, 1e4, -.02)), p, mg, y, ENC, oE(pr(T, a + (i ? .12 : 0), .8)), i < 1 ? iQ(pr(T, z - .1, .22)) : 0, { ls: -.02, al: 'g' }); }); c.restore();
  }
  son(t4 - .25, 'whoosh', .7); crans.forEach(k => { son(t4 + k * G, 'clic', .8); son(t4 + k * G - .2, 'whoosh', .25); });
  /* 10,5 – 13,2 : un aplat, le mot géant défile derrière la personne découpée */
  const t6 = t5 + 4 * G;
  function s5(c, T) {
    const u = T - t5, e = ioE(pr(u, -.32, .64)); if (e <= 0) return; c.save(); c.beginPath(); c.rect(0, 0, W * e, H); c.clip(); fond(c, CH);
    const hL0 = haut ? H * .2 : H * .36; gea.forEach((m, i) => { const t = HAUT(m), sz = taille(AFF, t, W * (haut ? 1.3 : 1.02), 1e4, -.04), w = large(AFF, sz, t, -.04), es = sz * .3, hL = Math.min(hL0, sz * AFF.cap * 2.6), ey = hL / (sz * AFF.cap), g = i % 2 ? 1 : -1, dx = (W - w) / 2 - g * W * .16 + g * (u * W * .11 + W * .9 * (oQ(pr(u, -.3, 1.3)) - 1)), y = (haut ? H * .1 : H * .12) + i * (hL + M * .045) + hL; for (let k = -1; k < 2; k++) ligne(c, AFF, sz, t, dx + k * (w + es), y, SCH, { al: 'g', ls: -.04, ey }); });
    const d = hS.d || h1.d; if (d) { const q = res(u - .05, .8, 6.5), ht = haut ? H * .74 : H * 1.02, k = Math.min(ht / d.height, W * 1.25 / d.width) * (1 + .03 * u), w = d.width * k; c.drawImage(d, CX - w * mix(.5, (hS.d ? hS : h1).x ?? .5, .8), H - d.height * k + (1 - q) * H * .5 + 4, w, d.height * k); }
    else { const q = res(u - .05, .8, 6.5), cw = haut ? W * .66 : W * .3, hh = haut ? cw * 1.3 : H * .74; c.save(); c.translate(CX, H * (haut ? .62 : .56) + (1 - q) * H * .8); c.rotate(.05 * (1 - q) - .025); c.beginPath(); c.rect(-cw / 2, -hh / 2, cw, hh); c.clip(); remplir(c, h2.p, -cw / 2, -hh / 2, cw, hh, 1.16 - .03 * u, h2.x ?? .5, h2.y); c.restore(); }
    coins(c, SCH, T, t5 + .2); c.restore();
  }
  son(t5 - .28, 'whoosh', .9); son(t5 + .05, 'impact', .5);
  /* la signature */
  const D = t6 + R.duree(5, 4.1, t6, .5, 1);
  function s6(c, T) {
    const u = T - t6, e = ioE(pr(u, -.32, .64)); if (e <= 0) return; c.save(); c.beginPath(); c.rect(0, H * (1 - e), W, H); c.clip(); fond(c, PAP); coins(c, ENC, T, t6 + .25);
    const ey = haut ? 1.9 : 1.15, yn = H - mg * 1.1, hn = cN * ey, pw = haut ? W * .6 : W * .24, ph = pw * 1.3, o = oE(pr(u, -.05, 1.1)), yc = (haut ? H * .385 : H * .36); const w = pw * (.5 + .5 * o), h = ph * o;
    if (h > 1) { c.save(); c.beginPath(); c.rect(CX - w / 2, yc - h / 2, w, h); c.clip(); const LF = [h2, ...PHO, h1], n = u > D - t6 - 1.9 ? LF.length - 1 : Math.floor(Math.max(0, u - .9) / (G / 2)) % LF.length, im = LF[n].p || LF[n]; remplir(c, im, CX - pw / 2, yc - ph / 2, pw, ph, 1.16 - .1 * oQ(pr(u, 0, 3)), .5, im === h2.p ? h2.y : .4); c.restore(); }
    grandNom(c, T, t6 + .2, yn, ENC, 1e9, ey); if (logo) { const t = M * .075, q = oE(pr(u, .5, .7)); c.save(); c.globalAlpha = q; poserLogo(c, logo, CX - t / 2, mg * .55 + (1 - q) * 20, t, CH); c.restore(); }
    const sg = haut ? M * .088 : M * .078, ys = haut ? yn - hn - mg * 2.6 : yc + sg * .3; if (haut) { monte(c, ITA, taille(ITA, sig, W * .9, sg, -.015), sig, CX, ys, ENC, oE(pr(T, t6 + .6, .9)), 0, { ls: -.015 }); monte(c, PET, si * 1.35, coller(f.cta), CX, ys + sg * .75, ENC, oE(pr(T, t6 + .75, .9))); } else { monte(c, ITA, Math.min(sg * 1.25, taille(ITA, sig, W * .33)), sig, mg, ys, ENC, oE(pr(T, t6 + .6, .9)), 0, { ls: -.015, al: 'g' }); monte(c, PET, si * 1.25, coller(f.cta), W - mg, ys, ENC, oE(pr(T, t6 + .75, .9)), 0, { al: 'd' }); }
    c.restore();
  }
  son(t6 - .28, 'whoosh', .8); son(t6 + .22, 'basse', .8); son(t6 + .75, 'ding', .4); for (let i = 1; i < PHO.length + 2; i++) son(t6 + .9 + i * G / 2, 'clic', .7);
  function peindre(c, T) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; if (T < t2 + .3) s1(c, T); if (T >= t2 + .3 && T < t3 + .7) s2(c, T); if (T >= t3 - .34 && T < t4 + .4) s3(c, T); if (T >= t4 - .3 && T < t5 + .4) s4(c, T); if (T >= t5 - .34 && T < t6 + .4) s5(c, T); s6(c, T); }
  return { W, H, dur: D, peindre, sons: S, segments: R.seg, musique: { piste: 'magazine' }, reperes: { t2, t3, t4, t5, t6 }, affiche: t2 + 1.8 };
};
/* =====================================================================================
   3. « Plein ciel » : un ciel tiré de la couleur du client, de la lumière, un téléphone qui travaille tout seul.
   fiche : { nom, url, c1, nuages: [haut, mer], visages: [{ photo, x, y, z, nom }], accroche: 'a|b', alertes: [..], promesse, titre: 'a|b', jour, creneaux: [{ h, quoi }], bulles: [..], duo: 'a|b', rappel, ok, oksous, cta, signature } */
MODELES.ciel = async function (f, format, V) {
  const haut = format !== 'paysage', W = haut ? 1080 : 1920, H = haut ? 1920 : 1080, CX = W / 2, CY = H / 2, M = Math.min(W, H), G = 60 / 112, S = [], son = (t, n, g = 1) => S.push([t, n, g]), al = hasard(77), R = cadence(V, G);
  /* un jaune assombri devient kaki : le ciel d'une marque dorée devient un coucher de soleil cuivré */
  const [L0, C0, Hb] = versLch(f.c1), H0 = Hb > .95 && Hb < 2.1 ? .8 : Hb, C = Math.max(C0, .08), K = { haut: lch(.36, C * .95, H0), mi: lch(.58, C * .85, H0 + .12), bas: lch(.79, .11, H0 + .75), hor: lch(.93, .055, H0 + 1.5), c: lch(cl(L0, .46, .58), C, H0), clair: lch(.95, .025, H0), enc: lch(.22, .06, H0), gris: lch(.6, .03, H0), pale: lch(.975, .008, H0), sec: lch(.72, .13, H0 + .9), ter: lch(.8, .11, H0 + 1.9) };
  /* le nuage est gris : ses ombres prennent la couleur du ciel du client */
  const teint = (im, om, lu = '#ffffff') => { if (!im) return im; const d = im.x.getImageData(0, 0, im.width, im.height), a = d.data, o = hx(om), l = hx(lu); for (let i = 0; i < a.length; i += 4) { const k = a[i] / 255; for (let j = 0; j < 3; j++) a[i + j] = o[j] + (l[j] - o[j]) * k; } im.x.putImageData(d, 0, 0); return im; };
  const NU = (await Promise.all(f.nuages.map(charger))).map((im, i) => teint(im, i === 2 ? lch(.55, C * .7, H0 + .15) : lch(.66, C * .5, H0 + .1), i === 2 ? lch(.985, .02, H0 + 1.4) : '#ffffff')), VI = await Promise.all(f.visages.map(async v => { const im = await charger(v.photo), c = toile(260, 260); if (im) { const d = Math.min(im.width, im.height) * v.z; c.x.beginPath(); c.x.arc(130, 130, 130, 0, 7); c.x.clip(); c.x.drawImage(im, im.width * v.x - d / 2, im.height * v.y - d / 2, d, d, 0, 0, 260, 260); } return c; }));
  const visage = (c, i, x, y, r) => { const q = r * 1.09; c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); c.drawImage(VI[i % VI.length], x - r, y - r, r * 2, r * 2); };
  const CIEL = toile(W, H); { const g = CIEL.x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, K.haut); g.addColorStop(.42, K.mi); g.addColorStop(.78, K.bas); g.addColorStop(1, K.hor); CIEL.x.fillStyle = g; CIEL.x.fillRect(0, 0, W, H); const s = CIEL.x.createRadialGradient(CX, H * .98, 0, CX, H * .98, H * .7); s.addColorStop(0, 'rgba(255,246,232,.85)'); s.addColorStop(1, 'rgba(255,246,232,0)'); CIEL.x.fillStyle = s; CIEL.x.fillRect(0, 0, W, H); const d = CIEL.x.getImageData(0, 0, W, H), a = d.data; for (let i = 0; i < a.length; i += 4) { const n = al() * 4 - 2; a[i] += n; a[i + 1] += n; a[i + 2] += n; } CIEL.x.putImageData(d, 0, 0); }
  const NF = NU.map(n => n && flouter(n, 26, .2));
  const nuage = (c, i, x, y, w, a, fl = 0, sx = 1) => { const im = fl ? NF[i] : NU[i]; if (!im || a <= 0) return; const h = w * im.height / im.width; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(sx, 1); c.drawImage(im, -w / 2, -h / 2, w, h); c.restore(); };
  /* la mer de nuages du bas, et deux grands nuages : la profondeur vient des vitesses différentes */
  const wm = Math.max(W * 1.16, H * 1.05), hm = NU[2] ? wm * NU[2].height / NU[2].width : 0;
  /* le texte blanc reste lisible même devant un nuage : une ombre du ciel, en haut et au centre */
  const VO = toile(W / 4, H / 4); { const e = VO.x, g = e.createLinearGradient(0, 0, 0, H / 4 * .36); g.addColorStop(0, rgba(K.haut, .8)); g.addColorStop(.55, rgba(K.haut, .5)); g.addColorStop(1, rgba(K.haut, 0)); e.fillStyle = g; e.fillRect(0, 0, W / 4, H / 4); e.translate(W / 8, H / 8); e.scale(haut ? 1 : 1.7, haut ? .8 : .75); const q = M / 4 * .75, z = e.createRadialGradient(0, 0, 0, 0, 0, q); z.addColorStop(0, rgba(K.mi, .62)); z.addColorStop(.5, rgba(K.mi, .42)); z.addColorStop(1, rgba(K.mi, 0)); e.fillStyle = z; e.fillRect(-q, -q, 2 * q, 2 * q); }
  const decor = (c, T, mer = 1, v = 0) => { c.drawImage(CIEL, 0, 0); const d = haut ? 1 : 1.05; nuage(c, 1, (haut ? W * .1 : W * .06) - T * 7, H * (haut ? .63 : .66) + v * .5, M * .82 * d, .95); nuage(c, 0, (haut ? W * .93 : W * .95) + T * 6, H * (haut ? .36 : .42) + v * .6, M * .74 * d, .95, 0, -1); if (mer) nuage(c, 2, CX + Math.sin(T * .25) * 24, H - hm * (haut ? .36 : .2) * mer + hm * .5 + (1 - mer) * hm + v, wm, 1); c.drawImage(VO, 0, 0, W, H); };
  /* mots lumineux */
  const LU = new Map(), lueur = (t, s, P = TIG) => { const k = t + s + P.f; let o = LU.get(k); if (o) return o; const w = large(P, s, t, -.035), m = s * .55, a = toile(w + 2 * m, s * 1.5 + 2 * m); const e = a.x; e.font = police(P, s); if ('letterSpacing' in e) e.letterSpacing = -.035 * s + 'px'; e.fillStyle = '#fff'; e.shadowColor = 'rgba(255,255,255,.55)'; e.shadowBlur = s * .22; e.fillText(t, m, m + s * 1.08); e.shadowColor = rgba(K.haut, .55); e.shadowBlur = s * .16; e.shadowOffsetY = s * .05; e.fillText(t, m, m + s * 1.08); o = { n: a, f: flouter(a, s * .16, .25), w, m, s }; LU.set(k, o); return o; };
  const mot = (c, t, s, x, y, k, o = 1, P = TIG) => { if (o <= 0 || k <= 0) return; const L = lueur(t, s, P), net = cl((k - .55) / .4); c.save(); c.globalAlpha *= o * cl(k * 2.2); c.translate(x, y + (1 - k) * s * .55); const w = L.n.width, h = L.n.height; if (net < 1) { c.save(); c.globalAlpha *= 1 - net; c.drawImage(L.f, -L.m, -L.m - s * 1.08, w, h); c.restore(); } if (net > 0) { c.globalAlpha *= net; c.drawImage(L.n, -L.m, -L.m - s * 1.08); } c.restore(); };
  const phrase = (c, t, s, x, y, T, t0, { t1 = 1e9, al = 'c', pas = .085, P = TIG, d = .62 } = {}) => { const m = coller(t).split(' '), e = s * .23, ws = m.map(q => large(P, s, q, -.035)), tot = ws.reduce((a, b) => a + b, 0) + e * (m.length - 1); let X = al === 'c' ? x - tot / 2 : al === 'd' ? x - tot : x; const o = 1 - ioC(pr(T, t1, .3)); m.forEach((q, i) => { mot(c, q, s, X, y - (1 - o) * s * .5, oC(pr(T, t0 + i * pas, d)), o, P); X += ws[i] + e; }); return tot; };
  const juste = (t, w, max, P = TIG) => taille(P, coller(t), w, max, -.03);
  /* ombre douce, une seule image étirée */
  const OM = toile(300, 300); { OM.x.filter = 'blur(26px)'; OM.x.fillStyle = rgba(K.haut, .9); rect(OM.x, 75, 85, 150, 150, 26); OM.x.fill(); }
  const ombre = (c, x, y, w, h, a = .5) => { c.save(); c.globalAlpha *= a; c.drawImage(OM, x - w * .5, y - h * .42, w * 2, h * 2); c.restore(); };
  const verre = (c, x, y, w, h, r, a = .9) => { pave(c, x, y, w, h, r, `rgba(255,255,255,${a})`); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 2.5; rect(c, x, y, w, h, r); c.stroke(); };
  const petit = (c, t, s, x, y, coul, P = TIT, al = 'g', max = 1e4) => ligne(c, P, taille(P, coller(t), max, s, -.015), coller(t), x, y, coul, { al, ls: -.015 });

  /* 0 – 2,9 : les alertes montent de partout */
  const t2 = R.duree(0, 5 * G, 0, .1, .4), a1 = coller(f.accroche).split('|'), cart = (haut ? [[.24, .15, .9], [.78, .25, 1.05], [.2, .33, .72], [.3, .68, 1.08], [.79, .765, .88], [.24, .87, 1.15], [.83, .1, .62], [.8, .9, .7]] : [[.14, .2, .9], [.84, .2, 1.05], [.37, .13, .66], [.11, .68, 1.05], [.89, .66, .95], [.33, .87, .85], [.68, .87, 1.08], [.63, .1, .6]]).map(([x, y, z], i) => ({ x: x * W, y: y * H, z, a: .1 + i * .13, r: (al() - .5) * .16, i }));
  const alerte = (() => { const c = f.alertes.map((t, i) => { const o = toile(600, 270), e = o.x; e.translate(60, 60); ombre(e, 20, 20, 440, 104, .55); verre(e, 20, 18, 440, 104, 32, .93); visage(e, i, 76, 70, 35); petit(e, t.nom || f.visages[i % f.visages.length].nom, 31, 128, 62, K.enc, TIG, 'g', 310); petit(e, t.txt || t, 27, 128, 98, i % 2 ? K.gris : '#E0355B', TIT, 'g', 310); return { n: o, f: flouter(o, 12, .35) }; }); return i => c[i % c.length]; })();
  function s1(c, T) {
    const q = iC(pr(T, t2 - .5, .6)); decor(c, T, 1, q * H * .9);
    cart.forEach(k => { const u = T - k.a, e = res(u, .74, 8); if (u <= 0) return; const L = alerte(k.i), fl = k.z < .8, z = (haut ? 1.02 : .98) * k.z, sec = Math.sin(u * 46) * Math.exp(-u * 7) * .05; c.save(); c.globalAlpha = cl(u * 7) * (fl ? .72 : 1); c.translate(mix(k.x, CX, 1 - e) + (k.x - CX) * q * 1.1, k.y + (1 - e) * H * .5 - u * 20 * k.z + (k.y - CY) * q * 1.1); c.rotate(k.r * (1 + q) + sec); c.scale(z * (1 + q * .7), z * (1 + q * .7)); c.drawImage(fl ? L.f : L.n, -300, -135, 600, 270); c.restore(); });
    const s = Math.min(...a1.map(l => juste(l, haut ? W * .9 : W * .5, haut ? 190 : 170))); a1.forEach((l, i) => phrase(c, l, s, CX, CY + (i - (a1.length - 1) / 2) * s * 1.02 + s * .32, T, .05 - .2 + i * .22, { t1: t2 - .5 }));
  }
  cart.forEach((k, i) => son(k.a, i % 2 ? 'pop' : 'tic', i % 2 ? .6 : .9)); son(t2 - .45, 'whoosh', 1);
  /* 2,9 – 5 : on passe au-dessus des nuages, le nom s'allume */
  const t3 = t2 + R.duree(1, 4 * G, t2, .35), logo = await charger(f.logo), NL = couper(f.nom, coller(f.nom).length > 12 ? 2 : 1), sN = Math.min(...NL.map(l => juste(l, haut ? W * .84 : W * .5, (haut ? 250 : 270) / (NL.length > 1 ? 1.35 : 1))));
  const icone = (c, x, y, r, a = 0) => { c.save(); c.translate(x, y); c.rotate(a); ombre(c, -r, -r, r * 2, r * 2, .55); const g = c.createLinearGradient(-r, -r, r, r); g.addColorStop(0, '#fff'); g.addColorStop(1, K.clair); pave(c, -r, -r, r * 2, r * 2, r * .52, g); if (logo) { c.save(); rect(c, -r, -r, r * 2, r * 2, r * .52); c.clip(); poserLogo(c, logo, -r, -r, r * 2, K.c); c.restore(); } else { const t = HAUT(f.nom)[0]; ligne(c, TIG, r * 1.35, t, 0, r * .47, K.c); } c.restore(); };
  const nomSeul = (c, T, t0, y, k = 1, t1 = 1e9) => { const s = sN * k, r = Math.max(s, M * .13) * .46; y += (NL.length - 1) * s * .25; const yh = y - (NL.length - 1) * s * 1.02; const e = res(T - t0 - .05, .58, 10), o = 1 - ioC(pr(T, t1, .3)); if (e > 0) { c.save(); c.globalAlpha = o; icone(c, CX, yh - s * .78 - r * 1.55 - (1 - o) * 60, r * e * 1.25, -.7 * (1 - e)); c.restore(); } NL.forEach((l, i) => phrase(c, l, s, CX, yh + i * s * 1.02, T, t0 + .18 + i * .12, { t1, d: .8 })); return y; };
  function s2(c, T) {
    const u = T - t2, e = oQ(pr(u, -.25, 1.3)); decor(c, T, .9, -(1 - e) * H * .9); [[.2, .3, 1.5], [.85, .62, 1.9], [.5, .9, 2.2]].forEach(([x, y, z], i) => nuage(c, i % 2, W * x, H * (y - 1.5 + e * 2.9), M * z * .85, 1 - pr(u, .5, .4), 1, i % 2 ? -1 : 1));
    const yn = nomSeul(c, T, t2 + .1, haut ? CY + sN * .42 : CY + sN * .5, 1, t3 - .42); const sp = haut ? 62 : 58; phrase(c, f.promesse, juste(f.promesse, W * .86, sp, TIT), CX, yn + sp * 1.7, T, t2 + .6, { t1: t3 - .42, P: TIT, pas: .05 });
  }
  son(t2 + .18, 'impact', .5); son(t2 + .3, 'ding', .6); son(t3 - .35, 'whoosh', .8);
  /* le téléphone : tout est dessiné dans un repère de 400 × 830 */
  const t4 = t3 + R.duree(2, 7 * G, t3, .2), PW = 400, PH_ = 830, CR = f.creneaux, tc = CR.map((_, i) => t3 + (2 + i) * G), HC = CR.length < 4 ? 126 : 92;
  const yC = i => 222 + i * (HC + 14);
  function ecran(c, T) {
    c.fillStyle = K.pale; c.fillRect(0, 0, PW, PH_); petit(c, '9:41', 19, 36, 42, K.enc, TIG); c.fillStyle = K.enc; rect(c, PW - 62, 28, 28, 14, 4); c.fill(); petit(c, f.jour, 35, 26, 122, K.enc, TIG, 'g', 250);
    const n = tc.filter(x => T >= x).length; icone(c, PW - 52, 108, 23); petit(c, `${n} sur ${CR.length}${f.compte ?? ' réservés'}`, 18, 26, 156, K.c, TIT); pave(c, 26, 174, PW - 52, 9, 5, K.clair); const av = tc.reduce((a, x) => a + res(T - x, .9, 10), 0) / CR.length; pave(c, 26, 174, Math.max(9, (PW - 52) * av), 9, 5, K.c);
    CR.forEach((r, i) => { const y = yC(i), u = T - tc[i], k = res(u, .6, 13); petit(c, r.h, 17, 26, y + HC / 2 + 6, K.gris, TIT); c.save(); c.strokeStyle = K.clair; c.lineWidth = 2.5; c.setLineDash([7, 7]); rect(c, 92, y, PW - 118, HC, 20); c.stroke(); c.restore();
      if (k > 0) { const coul = [K.c, K.sec, K.ter][i % 3]; c.save(); c.translate(92 + (PW - 118) / 2, y + HC / 2); c.scale(.7 + .3 * k, .7 + .3 * k); c.globalAlpha *= cl(u * 9); const w = PW - 118; c.fillStyle = '#fff'; ombre(c, -w / 2, -HC / 2, w, HC, .16); pave(c, -w / 2, -HC / 2, w, HC, 20, '#fff'); pave(c, -w / 2, -HC / 2, 8, HC, 4, coul); visage(c, i, -w / 2 + 48, 0, 25); petit(c, r.nom || f.visages[i % f.visages.length].nom, 21, -w / 2 + 88, r.quoi ? -5 : 7, K.enc, TIG, 'g', w - 140); if (r.quoi) petit(c, r.quoi, 17, -w / 2 + 88, 22, K.gris, TIT, 'g', w - 140); const q = res(u - .18, .55, 13); c.fillStyle = coul; c.beginPath(); c.arc(w / 2 - 28, 0, 13 * q, 0, 7); c.fill(); if (q > .5) { c.strokeStyle = '#fff'; c.lineWidth = 3.4; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(w / 2 - 34, 0); c.lineTo(w / 2 - 29.5, 5); c.lineTo(w / 2 - 22, -5); c.stroke(); } c.restore(); } });
    const yb = PH_ - 92; pave(c, 26, yb, PW - 52, 60, 30, K.c); petit(c, f.bouton, 22, PW / 2, yb + 38, '#fff', TIG, 'c', PW - 90); pave(c, PW / 2 - 62, PH_ - 15, 124, 5, 3, K.enc);
  }
  const telephone = (c, T, x, y, k, rot = 0, sk = 0) => { c.save(); c.translate(x, y); c.transform(Math.cos(rot), Math.sin(rot), -Math.sin(rot) + sk, Math.cos(rot), 0, 0); c.scale(k, k); ombre(c, -PW / 2, -PH_ / 2 + 30, PW, PH_, .75); const e = 13; if (sk) { c.fillStyle = K.haut; rect(c, -PW / 2 - e + 9, -PH_ / 2 - e + 5, PW + 2 * e, PH_ + 2 * e, 72); c.fill(); } const g = c.createLinearGradient(-PW / 2, 0, PW / 2, 0); g.addColorStop(0, '#5B5A66'); g.addColorStop(.06, '#15141B'); g.addColorStop(.94, '#15141B'); g.addColorStop(1, '#6A6975'); pave(c, -PW / 2 - e, -PH_ / 2 - e, PW + 2 * e, PH_ + 2 * e, 72, g); c.save(); rect(c, -PW / 2, -PH_ / 2, PW, PH_, 60); c.clip(); c.translate(-PW / 2, -PH_ / 2); ecran(c, T); c.restore(); pave(c, -56, -PH_ / 2 + 15, 112, 32, 16, '#0B0A10'); c.restore(); };
  /* 5 – 8,8 : les demandes arrivent et se rangent toutes seules */
  const kT = haut ? 1.62 : 1.02, yT = haut ? H * .645 : H * .54, xT = haut ? CX : W * .7, ti = coller(f.titre).split('|');
  const BU = f.bulles.map((t, i) => { const s = 32, w = large(TIT, s, coller(t), -.015) + 124, o = toile(w + 180, 260); o.x.translate(60, 60); ombre(o.x, 30, 24, w, 80, .5); verre(o.x, 30, 20, w, 80, 40, .95); visage(o.x, i, 74, 60, 27); petit(o.x, t, s, 116, 71, K.enc, TIT); return { c: o, w }; });
  const phoneA = T => { const e = res(T - t3 + .1, .8, 7), v = ioC(pr(T, t4 - .3, .75)); return { x: mix(xT, haut ? CX + W * .1 : CX, v), y: mix(yT + (1 - e) * H * 1.1 + Math.sin(T * 1.1) * 8, haut ? H * .52 : H * .55, v), k: mix(kT, haut ? 1.48 : 1.12, v), rot: mix(0, haut ? .11 : .12, v), sk: mix(0, -.1, v) }; };
  function s3(c, T) {
    const u = T - t3; decor(c, T, 1, 0); const o = { t1: t4 - .35 }, s = Math.min(...ti.map(l => juste(l, haut ? W * .88 : W * .4, haut ? 138 : 132))); ti.forEach((l, i) => phrase(c, l, s, haut ? CX : W * .075, (haut ? H * .088 : CY - (ti.length - 1) * s * .52 + s * .3) + i * s * 1.03, T, t3 + .1 + i * .16, { ...o, al: haut ? 'c' : 'g' }));
    const p = phoneA(T); telephone(c, T, p.x, p.y, p.k, p.rot, p.sk);
    BU.forEach((b, i) => { const a = tc[i] - .62, v = T - a; if (v <= 0 || T > tc[i] + .12) return; const g = i % 2 ? 1 : -1, e = res(v, .66, 12), h = iC(pr(T, tc[i] - .24, .3)), bx = p.x + (haut ? g * W * .25 : g < 0 ? -W * .1 : W * .15), by = p.y + (yC(i) + HC / 2 - PH_ / 2) * p.k - (haut ? 120 : 70), cx = p.x + 40 * p.k, cy = p.y + (yC(i) + HC / 2 - PH_ / 2) * p.k, x = mix(bx + g * (1 - e) * W * .4, cx, h), y = mix(by, cy, h) - Math.sin(h * Math.PI) * 50, z = (haut ? 1.12 : .92) * (1 - .55 * h); c.save(); c.globalAlpha = cl(v * 8) * (1 - iC(h)); c.translate(x, y); c.rotate(g * .05 * (1 - h)); c.scale(z, z); c.drawImage(b.c, -b.c.width / 2, -120); c.restore(); });
  }
  son(t3, 'whoosh', .5); tc.forEach((t, i) => { son(t - .6, 'whoosh', .28); son(t, 'pop', 1); son(t + .18, 'tic', .8); }); son(t4 - .3, 'whoosh', .8);
  /* 8,8 – 11 : le téléphone bascule entre deux mots */
  const t5 = t4 + R.duree(3, 4 * G, t4, .1, .45), du = coller(f.duo).split('|');
  function s4(c, T) {
    decor(c, T, 1, 0); const s = haut ? 210 : 220, z = iC(pr(T, t5 - .34, .4)), s0 = juste(du[0], haut ? W * .8 : W * .36, s), s9 = juste(du[1], haut ? W * .9 : W * .36, s);
    phrase(c, du[0], s0, haut ? W * .06 : W * .05, haut ? H * .125 : H * .25, T, t4 + .02, { al: 'g', t1: t5 - .3 }); const p = phoneA(T); telephone(c, T, p.x, p.y + (1 - 0) * 0, p.k * (1 + z * 3.4), p.rot * (1 - z), p.sk * (1 - z));
    phrase(c, du[1], s9, haut ? W * .94 : W * .95, haut ? H * .925 : H * .9, T, t4 + .5, { al: 'd', t1: t5 - .3 });
    const u = T - t4 - .95, e = res(u, .6, 10); if (u > 0 && z < 1) { const w = haut ? 760 : 620, h = haut ? 150 : 128, x = haut ? CX - w * .58 : CX - w * .86, y = (haut ? H * .46 : H * .5) + (1 - e) * 90; c.save(); c.globalAlpha = cl(u * 8) * (1 - z); c.translate(x + w / 2, y); c.scale(.8 + .2 * e, .8 + .2 * e); ombre(c, -w / 2, -h / 2, w, h, .7); verre(c, -w / 2, -h / 2, w, h, h * .32, .97); icone(c, -w / 2 + h * .52, 0, h * .29); petit(c, f.rappel.split('|')[0], h * .25, -w / 2 + h * 1.02, -h * .07, K.enc, TIG, 'g', w - h * 1.3); petit(c, f.rappel.split('|')[1], h * .21, -w / 2 + h * 1.02, h * .25, K.gris, TIT, 'g', w - h * 1.3); c.restore(); }
  }
  son(t4 + .95, 'ding', .8); son(t5 - .32, 'whoosh', 1);
  /* 11 – 12,9 : tout blanc, une seule phrase */
  const t6 = t5 + R.duree(4, 4 * G, t5, .25, .5);
  function s5(c, T) {
    const u = T - t5, k = ioQ(pr(u, -.3, .55)), D = Math.hypot(W, H) / 2; c.save(); c.beginPath(); c.arc(CX, CY, D * k * 1.02, 0, 7); c.clip(); const g = c.createRadialGradient(CX, CY, 0, CX, CY, D); g.addColorStop(0, '#fff'); g.addColorStop(1, K.clair); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const r = M * .13, y = CY - (haut ? M * .16 : M * .15), e = res(u - .12, .55, 11), fin = ioE(pr(T, t6 - .4, .5)); c.save(); c.translate(0, -fin * H * .6); for (let i = 0; i < 2; i++) { const q = pr(u, .2 + i * .22, 1); if (q > 0 && q < 1) { c.strokeStyle = rgba(K.c, .35 * (1 - q)); c.lineWidth = 5; c.beginPath(); c.arc(CX, y, r * (1 + 1.5 * oC(q)), 0, 7); c.stroke(); } }
    c.fillStyle = K.c; c.beginPath(); c.arc(CX, y, r * e, 0, 7); c.fill(); const t = ioC(pr(u, .28, .4)); if (t > 0) { c.strokeStyle = '#fff'; c.lineWidth = r * .17; c.lineCap = c.lineJoin = 'round'; const P = [[-.4, .03], [-.1, .32], [.43, -.3]], l1 = .42, a = cl(t / l1), b = cl((t - l1) / (1 - l1)); c.beginPath(); c.moveTo(CX + P[0][0] * r, y + P[0][1] * r); c.lineTo(CX + mix(P[0][0], P[1][0], a) * r, y + mix(P[0][1], P[1][1], a) * r); if (b > 0) c.lineTo(CX + mix(P[1][0], P[2][0], b) * r, y + mix(P[1][1], P[2][1], b) * r); c.stroke(); }
    const s = juste(f.ok, haut ? W * .86 : W * .6, haut ? 150 : 150); monte(c, TIG, s, coller(f.ok), CX, y + r + s * 1.25, K.enc, oE(pr(u, .3, .8)), 0, { ls: -.04 }); monte(c, TIT, s * .38, coller(f.oksous), CX, y + r + s * 1.95, K.gris, oE(pr(u, .45, .8)), 0, { ls: -.02 }); c.restore(); c.restore();
  }
  son(t5 + .12, 'impact', .4); son(t5 + .32, 'vente', .7); son(t6 - .3, 'whoosh', .8);
  /* la fin : au-dessus des nuages, les clients flottent autour du nom */
  const D = t6 + R.duree(5, 4, t6, .5, 1), OR = (haut ? [[.2, .2, 74], [.8, .165, 92], [.86, .36, 58], [.13, .4, 62], [.5, .1, 52], [.2, .76, 80], [.82, .79, 66]] : [[.14, .26, 74], [.84, .22, 88], [.9, .55, 60], [.09, .58, 64], [.3, .13, 50], [.27, .82, 62], [.71, .84, 72]]);
  if (haut && NL.length > 1) { OR[2][1] = .29; OR[3][1] = .31; }
  function s6(c, T) {
    const u = T - t6, k = ioE(pr(u, -.42, .7)); if (k <= 0) return; c.save(); c.beginPath(); c.rect(0, H * (1 - k), W, H); c.clip(); c.translate(0, (1 - k) * H * .5); decor(c, T, 1.15, 0);
    OR.slice(0, Math.max(VI.length, 5)).forEach(([x, y, r], i) => { const e = res(u - .25 - i * .07, .6, 9); if (e <= 0) return; const X = CX + (x * W - CX) * (.5 + .5 * e), Y = CY + (y * H - CY) * (.5 + .5 * e) + Math.sin(T * 1.3 + i * 2) * 11; c.save(); c.globalAlpha = cl(e * 2); ombre(c, X - r, Y - r, r * 2, r * 2, .5); visage(c, i, X, Y, r * e * (haut ? 1 : .95)); c.restore(); });
    const y = nomSeul(c, T, t6, haut ? CY + sN * .2 : CY + sN * .3, haut ? 1 : .86); const sg = juste(f.signature, W * .8, haut ? 58 : 52, TIT); phrase(c, f.signature, sg, CX, y + sg * 1.75, T, t6 + .45, { P: TIT, pas: .05 });
    const q = res(u - .95, .6, 11), sb = haut ? 50 : 42, t = coller(f.cta), wb = large(TIG, sb, t, -.015) + sb * 2, hb = sb * 2.2, p = 1 + .035 * Math.exp(-((Math.max(0, u - 2)) % (2 * G)) * 7) * (u > 2 ? 1 : 0); if (q > 0) { c.save(); c.translate(CX, y + sg * 1.75 + hb * 1.05); c.scale(q * p, q * p); ombre(c, -wb / 2, -hb / 2, wb, hb, .6); pave(c, -wb / 2, -hb / 2, wb, hb, hb / 2, '#fff'); petit(c, t, sb, 0, sb * .35, K.c, TIG, 'c'); c.restore(); } c.restore();
  }
  son(t6 + .2, 'basse', .7); OR.forEach((_, i) => son(t6 + .25 + i * .07, 'tic', .7)); son(t6 + .95, 'pop', .9); son(t6 + 1, 'ding', .5);
  function peindre(c, T) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; if (T < t2 + .08) s1(c, T); else if (T < t3) s2(c, T); else if (T < t4) s3(c, T); else if (T < t5 + .3) s4(c, T); if (T >= t5 - .3 && T < t6 + .3) s5(c, T); s6(c, T); }
  return { W, H, dur: D, peindre, sons: S, segments: R.seg, musique: { piste: 'ciel' }, reperes: { t2, t3, tc, t4, t5, t6 }, affiche: t4 - .5 };
};
/* =====================================================================================
   4. « Le clip » : tout est sombre, la photo arrive en tranches, la lumière de la marque balaie l'écran, les mots tombent sur le temps.
   fiche : { nom: 'A|B', url, c1, accroche: 'a|b|c', heros: [{ photo, detour }], photos: [..], points: [..3], signature, infos: [g, d], cta } */
MODELES.clip = async function (f, format, V) {
  const haut = format !== 'paysage', W = haut ? 1080 : 1920, H = haut ? 1920 : 1080, CX = W / 2, CY = H / 2, M = Math.min(W, H), G = 60 / 140, S = [], son = (t, n, g = 1) => S.push([t, n, g]), R = cadence(V, G), al = hasard(31);
  const [L0, C0, H0] = versLch(f.c1), gris = C0 < .035, NU = '#0B0A0C', BL = '#F7F4EF', C1 = gris ? '#F7F4EF' : lch(cl(L0, .56, .84), Math.max(C0, .14), H0), LU = gris ? '#FFFFFF' : lch(.86, .1, H0), SB = gris || L0 > .72 ? '#0B0A0C' : '#FFFFFF', mg = M * .055, logo = await charger(f.logo);
  const heros = (await Promise.all(f.heros.map(async h => ({ p: await charger(h.photo), d: await charger(h.detour), cx: h.cx, x: h.x ?? .5, y: h.y ?? .4 })))).filter(h => h.p), h1 = heros[0], h2 = heros[1] || h1, hS = heros.find(h => h.d), PHO = (await Promise.all(f.photos.map(charger))).filter(Boolean), TP = [h1, h2, ...PHO.map(p => ({ p, x: .5, y: .4 }))];
  const ac = f.accroche.split('|').map(HAUT), nom = f.nom.split('|').map(HAUT), pt = f.points.map(HAUT), sig = coller(f.signature), inf = f.infos.map(coller);
  const noir = (c, a = 1) => { c.fillStyle = `rgba(11,10,12,${a})`; c.fillRect(0, 0, W, H); };
  /* chaque photo passe dans la même chambre noire : plus dense, un peu de couleur de la marque dans les ombres */
  const CN = new Map(), chambre = h => { let o = CN.get(h.p); if (o) return o; const k = Math.min(1, 1700 / Math.max(h.p.width, h.p.height)); o = toile(h.p.width * k, h.p.height * k); o.x.filter = 'contrast(1.1) saturate(1.06) brightness(.97)'; o.x.drawImage(h.p, 0, 0, o.width, o.height); o.x.filter = 'none'; if (!gris) { o.x.globalCompositeOperation = 'soft-light'; o.x.globalAlpha = L0 > .72 ? .14 : .28; o.x.fillStyle = C1; o.x.fillRect(0, 0, o.width, o.height); } CN.set(h.p, o); return o; }; TP.forEach(chambre);
  const pose = (c, h, z = 1, x = 0, y = 0, w = W, hh = H, dx = 0, dy = 0) => remplir(c, chambre(h), x, y, w, hh, z, h.x + dx, h.y + dy);
  const voile = (c, a = .8, b = .15) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(11,10,12,${b})`); g.addColorStop(.4, 'rgba(11,10,12,0)'); g.addColorStop(1, `rgba(11,10,12,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); };
  /* le grain, et l'éclat : une lumière douce de la couleur de la marque */
  const GR = [0, 1, 2].map(() => { const g = toile(270, 270), d = g.x.createImageData(270, 270); for (let i = 0; i < d.data.length; i += 4) { const v = al() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 20; } g.x.putImageData(d, 0, 0); return g; });
  const grain = (c, T) => { c.save(); c.globalCompositeOperation = 'overlay'; c.globalAlpha = .85; c.fillStyle = c.createPattern(GR[Math.floor(Math.max(0, T) * 14) % 3], 'repeat'); c.scale(1.6, 1.6); c.fillRect(0, 0, W, H); c.restore(); };
  const HA = toile(400, 400); { const g = HA.x.createRadialGradient(200, 200, 0, 200, 200, 200); g.addColorStop(0, rgba(C1, .9)); g.addColorStop(.25, rgba(C1, .42)); g.addColorStop(1, rgba(C1, 0)); HA.x.fillStyle = g; HA.x.fillRect(0, 0, 400, 400); }
  const halo = (c, x, y, w, h, a) => { if (a <= 0) return; c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = cl(a); c.drawImage(HA, x - w / 2, y - h / 2, w, h); c.restore(); };
  /* le néon : un tube de la couleur de la marque, k allumage */
  const neon = (c, x0, y0, x1, y1, e, k) => { if (k <= 0) return; const L = Math.hypot(x1 - x0, y1 - y0); c.save(); c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0)); c.globalAlpha *= k; c.save(); c.globalCompositeOperation = 'screen'; c.drawImage(HA, -e * 16, -e * 16, L + e * 32, e * 32); c.restore(); c.lineCap = 'round'; c.strokeStyle = C1; c.lineWidth = e * 1.9; c.beginPath(); c.moveTo(0, 0); c.lineTo(L, 0); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = e * .9; c.beginPath(); c.moveTo(0, 0); c.lineTo(L, 0); c.stroke(); c.restore(); };
  const vacille = (u, d = .5) => u <= 0 ? 0 : u > d ? 1 : [1, .1, .8, .25, 1, .6, 1][Math.floor(u / d * 7)] ?? 1;
  const si = M * .026, coins = (c, T, t0, k = BL, b = inf[1]) => { monte(c, PET, si, inf[0], mg, mg + si * .7, k, oE(pr(T, t0, .7)), 0, { al: 'g' }); monte(c, PET, si, b, W - mg, mg + si * .7, k, oE(pr(T, t0 + .08, .7)), 0, { al: 'd' }); };
  /* un mot qui tombe : il arrive trop grand et flou, se pose net sur le temps, et la photo encaisse */
  const tombe = (c, P, s, t, x, y, k, T, t0, o = {}) => { const u = T - t0; if (u < -.1) return; const q = pr(u, -.1, .14), z = mix(1.9, 1, oC(q)) * (1 + .012 * Math.exp(-Math.max(0, u) * 9) * Math.sin(u * 60)); c.save(); c.globalAlpha *= q; c.translate(x, y); c.scale(z, z); ligne(c, P, s, t, 0, 0, k, o); c.restore(); };
  const choc = (T, L) => L.reduce((a, t) => a + (T >= t ? Math.exp(-(T - t) * 13) : 0), 0);
  const LG = W - 2 * mg, TX = haut ? LG : W * .62;

  /* 1 : la photo arrive en tranches qui se recalent à chaque temps, l'accroche tombe mot par mot */
  const t2 = R.duree(0, 6 * G, 0, .2, .2), NT = haut ? 9 : 7, DX = [...Array(NT)].map((_, i) => (i % 2 ? 1 : -1) * (.35 + al() * .65)), sA = Math.min(...ac.map(l => taille(AFF, l, TX, haut ? 300 : 250, -.035))), eA = haut ? 1.45 : 1.12, hA = sA * AFF.cap * eA * 1.13, pasA = Math.min(G * 2, (t2 - G * 1.5) / ac.length), TA = ac.map((_, i) => G * .5 + i * pasA);
  function s1(c, T) {
    noir(c); const n = Math.min(3, Math.floor(T / G)), cale = 1 - Math.min(1, (n + oE(pr(T % G, 0, .3))) / 3), e = choc(T, TA), z = (haut ? 1.14 : 1.24) - .09 * T / t2 + .03 * e;
    for (let i = 0; i < NT; i++) { const y = H * i / NT, h = H / NT, a = oE(pr(T, i * .022, .3)); if (a <= 0) continue; c.save(); c.beginPath(); c.rect(0, y, W, h + 1); c.clip(); c.globalAlpha = a; c.translate(DX[i] * W * .55 * cale + DX[i] * 14 * e, 0); pose(c, h1, z); c.restore(); }
    voile(c, .88, .3); const b = ioC(pr(T, 0, t2)); halo(c, W * (-.2 + 1.4 * b), H * .3, M * 1.5, H * 1.1, .5); coins(c, T, .15);
    const y0 = H - mg * (haut ? 2.6 : 1.3) - (ac.length - 1) * hA; ac.forEach((l, i) => tombe(c, AFF, sA, l, mg, y0 + i * hA, BL, T, TA[i], { al: 'g', ls: -.035, ey: eA }));
    const k = pr(T, t2 - .2, .2); if (k > 0) { c.fillStyle = rgba(LU, k * k); c.fillRect(0, 0, W, H); }
  }
  son(0, 'whoosh', .7); TA.forEach(t => son(t, 'impact', .5)); [1, 2, 3].forEach(i => son(i * G, 'clic', .8)); son(t2 - .25, 'whoosh', .8);
  /* 2 : la couleur de la marque prend l'écran, le nom tourne derrière la personne */
  const t3 = t2 + R.duree(1, 6 * G, t2, .25), nomL = nom.join(' ');
  function s2(c, T) {
    const u = T - t2; c.fillStyle = C1; c.fillRect(0, 0, W, H); { const g = c.createRadialGradient(CX, H * .45, 0, CX, H * .45, Math.max(W, H) * .75); g.addColorStop(0, rgba(LU, .55)); g.addColorStop(.5, rgba(C1, 0)); g.addColorStop(1, 'rgba(11,10,12,.5)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    const NR = haut ? 7 : 4, hl = (H * (haut ? .86 : .9)) / NR, s = hl * .8 / AFF.cap / (haut ? 1.25 : 1), ey = haut ? 1.25 : 1, w = large(AFF, s, nomL, -.04) + s * .45, q0 = oQ(pr(u, -.05, .8)); for (let r = 0; r < NR; r++) { const d = r % 2 ? 1 : -1, x = -((((u * W * .09 + (1 - q0) * W * 1.1) * d + r * w * .37) % w) + w) % w; c.save(); c.globalAlpha = r % 2 ? .2 : 1; for (let k = 0; x + k * w < W; k++) ligne(c, AFF, s, nomL, x + k * w, H * (haut ? .07 : .05) + (r + .86) * hl, SB, { al: 'g', ls: -.04, ey }); c.restore(); }
    const k = res(u - .02, .74, 8);
    if (hS) { const d = hS.d, z = Math.max((haut ? H * .5 : H * .96) / d.height, haut ? W * 1.02 / d.width : 0) * (1 + .025 * u), w = d.width * z, h = d.height * z; c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 70; c.shadowOffsetX = -26; c.drawImage(d, CX - w * hS.cx, H - h + (1 - k) * H * .7 + 4, w, h); c.restore(); }
    else { const w = haut ? W * .74 : W * .36, h = haut ? w * 1.28 : H * .8; c.save(); c.translate(CX, H * .54 + (1 - k) * H); c.rotate(-.05 + .04 * (1 - k)); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 80; c.shadowOffsetY = 30; c.fillStyle = NU; c.fillRect(-w / 2, -h / 2, w, h); c.shadowColor = 'transparent'; c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.clip(); pose(c, h1, 1.12 - .02 * u, -w / 2, -h / 2, w, h); c.restore(); }
    { const g = c.createLinearGradient(0, H * .66, 0, H); g.addColorStop(0, 'rgba(11,10,12,0)'); g.addColorStop(1, 'rgba(11,10,12,.86)'); c.fillStyle = g; c.fillRect(0, H * .66, W, H * .34); } const ss = taille(TIG, sig, LG, M * .072, -.03); monte(c, TIG, ss, sig, haut ? CX : mg, H - mg * (haut ? 2 : 1.2), BL, oE(pr(u, .55, .7)), 0, { ls: -.03, al: haut ? 'c' : 'g' });
    const fl = 1 - pr(u, 0, .22); if (fl > 0) { c.fillStyle = rgba(LU, fl * fl); c.fillRect(0, 0, W, H); }
  }
  if (hS) { const p = toile(40, 40); p.x.drawImage(hS.d, 0, 0, 40, 40); const a = p.x.getImageData(0, 0, 40, 40).data; let m = 0, n = 0; for (let i = 0; i < 1600; i++) if (a[i * 4 + 3] > 128) { m += i % 40; n++; } hS.cx ??= mix(.5, (m / (n || 1) + .5) / 40, .75); }
  son(t2, 'basse', .9); son(t2 + .05, 'impact', .55); son(t2 + .55, 'tic', .6);
  /* 3 : trois plans coupés net, l'écran se fend en deux, le point claque sur un ruban */
  const d1 = R.duree(2, 4 * G, t3, .12, .2), d2 = R.duree(3, 4 * G, t3 + d1, .12, .2), d3 = R.duree(4, 4 * G, t3 + d1 + d2, .12, .2), TPt = [t3, t3 + d1, t3 + d1 + d2], t4 = t3 + d1 + d2 + d3;
  function s3(c, T) {
    const i = T >= TPt[2] ? 2 : T >= TPt[1] ? 1 : 0, u = T - TPt[i], D = [d1, d2, d3][i], a = TP[(i * 2 + 1) % TP.length], b = TP[(i * 2 + 2) % TP.length], o = oQ(pr(u, -.02, .42)), im = Math.exp(-u * 12), z = 1.12 + .07 * u / D + .1 * im; noir(c);
    /* la fente penche, et change de côté à chaque plan */
    const p = (i % 2 ? -1 : 1) * M * .1, f0 = haut ? H * [.5, .56, .46][i] : W * [.52, .46, .54][i];
    const moitie = (n, h, zz, d) => { c.save(); c.beginPath(); if (haut) n ? (c.moveTo(0, f0 + p), c.lineTo(W, f0 - p), c.lineTo(W, H), c.lineTo(0, H)) : (c.moveTo(0, 0), c.lineTo(W, 0), c.lineTo(W, f0 - p), c.lineTo(0, f0 + p)); else n ? (c.moveTo(f0 + p, 0), c.lineTo(W, 0), c.lineTo(W, H), c.lineTo(f0 - p, H)) : (c.moveTo(0, 0), c.lineTo(f0 + p, 0), c.lineTo(f0 - p, H), c.lineTo(0, H)); c.closePath(); c.clip(); const g = (1 - o) * d; if (haut) pose(c, h, zz, g * W, n ? f0 - M * .1 : 0, W, n ? H - f0 + M * .1 : f0 + M * .1); else pose(c, h, zz, n ? f0 - M * .1 : 0, g * H, n ? W - f0 + M * .1 : f0 + M * .1, H); c.restore(); };
    moitie(0, a, z, 1); moitie(1, b, z * 1.1, -1); voile(c, .5, .35);
    const nk = vacille(u - .1, .28); if (haut) neon(c, -40, f0 + p * (1 + 80 / W), W + 40, f0 - p * (1 + 80 / W), M * .006, nk); else neon(c, f0 + p * (1 + 80 / H), -40, f0 - p * (1 + 80 / H), H + 40, M * .006, nk);
    coins(c, T, t3 + .1, BL, `${i + 1} / 3`);
    const L = couper(pt[i], pt[i].length > 11 ? 2 : 1), s = Math.min(...L.map(l => taille(AFF, l, haut ? W * .8 : W * .5, M * .2, -.03))), e = haut ? 1.25 : 1.1, hb = s * AFF.cap * e * 1.62, g = haut ? 1 : 1; L.forEach((l, j) => { const q = oE(pr(u, .05 + j * .09, .42)); if (q <= 0) return; const w = large(AFF, s, l, -.03) + s * .62, y = (haut ? f0 : H * .56) + (j - (L.length - 1) / 2) * hb * 1.03, x = haut ? CX + (j % 2 ? 1 : -1) * Math.min(W * .04, (W - w) / 2) * (L.length > 1 ? 1 : 0) : f0; c.save(); c.translate(x + (1 - q) * (j % 2 ? 1 : -1) * W, y); c.rotate(haut ? -Math.atan2(2 * p, W) : -.035); c.fillStyle = j % 2 ? BL : C1; c.fillRect(-w / 2, -hb / 2, w * g, hb); ligne(c, AFF, s, l, 0, s * AFF.cap * e / 2, j % 2 ? NU : SB, { ls: -.03, ey: e }); c.restore(); });
    if (u < .09) { c.fillStyle = rgba(BL, .22 * (1 - u / .09)); c.fillRect(0, 0, W, H); }
  }
  TPt.forEach(t => { son(t - .12, 'whoosh', .6); son(t, 'basse', .7); son(t + .06, 'impact', .4); son(t + .15, 'tic', .6); });
  /* 4 : le mur, une photo par demi-temps, puis on plonge dans celle du milieu */
  const t5 = t4 + 4 * G, NX = haut ? 2 : 4, NY = haut ? 4 : 2, NC = NX * NY, ORD = haut ? [0, 3, 4, 7, 1, 2, 5, 6] : [0, 5, 2, 7, 4, 1, 6, 3], j = M * .014, cw = (W - j * (NX + 1)) / NX, ch = (H - j * (NY + 1)) / NY, AC = haut ? [2, 5] : [1, 6];
  function s4(c, T) {
    const u = T - t4, pl = iC(pr(u, 4 * G - .4, .4)); noir(c); c.save(); const k = ORD[NC - 1], px = j + (k % NX) * (cw + j) + cw / 2, py = j + Math.floor(k / NX) * (ch + j) + ch / 2, z = 1 + pl * 5; c.translate(mix(CX, CX, pl), CY); c.scale(z, z); c.translate(-mix(CX, px, Math.min(1, pl * 1.4)), -mix(CY, py, Math.min(1, pl * 1.4)));
    ORD.forEach((cel, n) => { const t = n * G / 3, q = oQ(pr(u, t, .3)); if (q <= 0) return; const x = j + (cel % NX) * (cw + j), y = j + Math.floor(cel / NX) * (ch + j), d = n % 4; c.save(); c.beginPath(); c.rect(x + (d === 1 ? cw * (1 - q) : 0), y + (d === 0 ? ch * (1 - q) : 0), d % 2 ? cw * q : cw, d % 2 ? ch : ch * q); c.clip(); if (AC.includes(cel)) { c.fillStyle = cel === AC[0] ? C1 : BL; c.fillRect(x, y, cw, ch); const m = cel === AC[0] ? nom : [HAUT(inf[0])], s = Math.min(...m.map(l => taille(AFF, l, cw * .84, ch * .5, -.03))), e = Math.min(2.2, ch * .72 / m.length / (s * AFF.cap * 1.12)), h = s * AFF.cap * e * 1.12; m.forEach((l, i) => ligne(c, AFF, s, l, x + cw / 2, y + ch / 2 + (i - (m.length - 1) / 2) * h + s * AFF.cap * e / 2, cel === AC[0] ? SB : NU, { ls: -.03, ey: e })); } else pose(c, TP[(n + 1) % TP.length], 1.25 - .1 * oC(pr(u, t, 2)), x, y, cw, ch); if (u - t < .12) { c.fillStyle = rgba(BL, .7 * (1 - (u - t) / .12)); c.fillRect(x, y, cw, ch); } c.restore(); }); c.restore(); if (pl > .6) noir(c, (pl - .6) / .4);
  }
  ORD.forEach((_, n) => son(t4 + n * G / 3, n % 2 ? 'tic' : 'clic', 1)); son(t5 - .45, 'whoosh', 1);
  /* 5 : le noir, le néon s'allume, le nom reste */
  const DF = t5 + R.duree(5, 9 * G, t5, .45, 1), sN = Math.min(...nom.map(l => taille(AFF, l, haut ? LG : W * .5, haut ? 420 : 330, -.04))), eN = haut ? 1.5 : 1.2, hN = sN * AFF.cap * eN * 1.12;
  function s5(c, T) {
    const u = T - t5; noir(c); const a = vacille(u - .12, .42), z = 1.16 - .06 * oC(pr(u, 0, 4)), h = h1; c.save(); c.globalAlpha = .08 + .92 * a; if (haut) pose(c, h, z, 0, 0, W, H * .66); else pose(c, h, z, W * .42, 0, W * .58, H); c.restore();
    { const g = haut ? c.createLinearGradient(0, H * .28, 0, H * .665) : c.createLinearGradient(W * .42, 0, W * .74, 0); g.addColorStop(haut ? 0 : 1, 'rgba(11,10,12,0)'); g.addColorStop(haut ? 1 : 0, 'rgba(11,10,12,1)'); c.fillStyle = g; c.fillRect(haut ? 0 : W * .42 - 2, 0, W, haut ? H * .67 : H); } halo(c, haut ? CX : W * .3, haut ? H * .6 : CY, W * 1.3, H * .8, .3 * a); coins(c, T, t5 + .5);
    const hb = M * .1, yb = haut ? H - mg * 2.4 - hb : H * .5 + nom.length * hN / 2 + M * .1, y0 = (haut ? yb - M * .1 : H * .5 + nom.length * hN / 2) - (nom.length - 1) * hN - (haut ? M * .03 : M * .02), x = mg; nom.forEach((l, i) => monte(c, AFF, sN, l, x, y0 + i * hN, BL, oE(pr(u, .3 + i * .1, .7)), 0, { al: 'g', ls: -.04, ey: eN }));
    const yn = y0 - hN - M * .055, ln = oE(pr(u, .1, .6)); neon(c, x + M * .01, yn, x + M * .01 + (haut ? LG : W * .5) * ln - M * .02, yn, M * .007, vacille(u - .1, .45)); if (logo) { c.save(); c.globalAlpha = oC(pr(u, .5, .5)); poserLogo(c, logo, x, yn - M * .15, M * .11, C1); c.restore(); }
    const q = res(u - .8, .6, 12), sb = taille(TIG, coller(f.cta), LG * .8, M * .046, -.02), wb = large(TIG, sb, coller(f.cta), -.02) + hb, p = 1 + .03 * Math.exp(-((Math.max(0, u - 2 * G)) % (2 * G)) * 7) * (u > 4 * G ? 1 : 0); if (q > 0) { c.save(); c.translate(x + wb / 2, yb + hb / 2); c.scale(q * p, q * p); pave(c, -wb / 2, -hb / 2, wb, hb, hb / 2, C1); ligne(c, TIG, sb, coller(f.cta), 0, sb * .35, SB, { ls: -.02 }); c.restore(); }
  }
  son(t5 + .12, 'clic', 1); son(t5 + .24, 'clic', .8); son(t5 + .3, 'basse', .9); son(t5 + .8, 'pop', .8); son(t5 + .9, 'ding', .4);
  function peindre(c, T) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; if (T < t2) s1(c, T); else if (T < t3) s2(c, T); else if (T < t4) s3(c, T); else if (T < t5) s4(c, T); else s5(c, T); grain(c, T); }
  return { W, H, dur: DF, peindre, sons: S, segments: R.seg, musique: { piste: 'clip' }, reperes: { t2, t3, t4, t5 }, affiche: t5 + 2 };
};
/*SUITE*/
const film = async (m, f, format = 'portrait', mots = null) => { await polices(); const V = minuter(f.dit, mots); return { ...await MODELES[m](f, format, V), vrai: !!(V && V.vrai) }; };
return { film, couper, coller, modeles: Object.keys(MODELES), outils: { cl, mix, lch, versLch, rgba, aplats, AFF, PET, SER, ITA, TIT, TIG, HAUT, large, taille, ligne, toile, charger, remplir, rect, pave, eclairer, polices, poserLogo, hasard } };
})();
