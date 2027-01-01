/* Mouvia · du site du client au film (01/01/2027).
   MVF.lignes(style, marque, accroche) → les phrases dites par la voix, une par scène. Ce sont aussi les mots à l'écran.
   MVF.film(style, marque, lignes, format, mots, { detourer }) → le film, prêt à jouer ou à fabriquer.
   Rien n'est inventé : ni avis, ni chiffre, ni client. Tout vient de la marque ou de phrases neutres. */
const MVF = (() => {
const STYLES = [['affiche', 'L’affiche', 'Lettres géantes et couleurs franches.'], ['magazine', 'Le magazine', 'Tes photos en très grand.'], ['clip', 'Le clip', 'Sombre, rapide, sur le rythme.'], ['collage', 'Le collage', 'Papier déchiré et autocollants.'], ['plongeon', 'Le plongeon', 'On plonge de photo en photo.'], ['cases', 'Les cases', 'Tes photos et tes atouts en tuiles.'], ['ticket', 'Le ticket', 'Tout s’imprime sur un ticket.'], ['depart', 'Le départ', 'Un panneau dont les lettres tournent.'], ['discussion', 'La discussion', 'Ton offre en messages géants.'], ['cartes', 'Les cartes', 'Tes photos en jeu de cartes.'], ['liquide', 'Le liquide', 'La couleur monte et coule.'], ['ciel', 'Plein ciel', 'Ton offre sur un téléphone.']], IDS = STYLES.map(s => s[0]), est = s => IDS.includes(s);
const coller = MVT.coller, maj = s => s ? s[0].toUpperCase() + s.slice(1) : s, net = s => coller(s || '').replace(/[.!…]+$/, '');
/* coupe court sans finir sur un petit mot */
const court = (s, n) => { s = net(s); if (s.length <= n) return s; const m = s.slice(0, n + 1).split(' '); m.pop(); while (m.length > 1 && /^(de|du|des|le|la|les|un|une|ton|ta|tes|votre|vos|son|sa|ses|leur|leurs|quelques|chaque|tous|toutes|très|ce|cette|ces|et|à|en|pour|avec|sur|dans|au|aux|qui|que|ou|sans|d|l)$/i.test(m.at(-1))) m.pop(); return m.join(' ').replace(/[,;:]$/, ''); };
const point = s => /[.?!…]$/.test(s) ? s : s + '.';
/* trois points vrais : les arguments lus sur son site, sinon ses titres courts, sinon des phrases qui n'engagent à rien */
/* les titres de rubrique d'un site (« Nos tarifs », « Avis », « Cas d'usage ») ne sont pas des arguments */
const RUBRIQUE = /[·•|–—/?:!*#@{}]|\p{Extended_Pictographic}|cas d.usage|tuto|tarif|faq|question|explorer|le site|espace|contact|mention|menu|accueil|panier|matrice|signature|nos prestations|nos services|plan d|suivez|nous trouver|en savoir|découvr/iu;
const trois = b => {
  const l = (b.args || []).filter(t => t && (b.auto === undefined || !RUBRIQUE.test(t) && t !== t.toUpperCase())).map(t => maj(court(t, 26))).filter((t, i, a) => t.length > 3 && a.findIndex(u => u.toLowerCase() === t.toLowerCase()) === i);
  /* pas assez d'arguments : les trois étapes, toujours vraies, plutôt qu'un titre pris au hasard sur le site */
  if (l.length >= 3) return l.slice(0, 3);
  const e = b.tone === 'vous' ? ['Vous regardez le site', 'Vous choisissez', 'On s’occupe de vous'] : ['Tu regardes le site', 'Tu choisis', 'On s’occupe de toi'];
  return [...l, ...e.slice(l.length)];
};
const GENRES = [['manger', /restau|pizz|burger|boulang|p[âa]tiss|traiteur|caf[ée]|bistro|sushi|cuisin/i, 'On partage ?', 'On partage ?', 'C’est commandé.', 'Réserve'], ['rdv', /barbi|barber|coiff|coach|massage|beaut|ongle|spa\b|yoga|plomb|[ée]lectric|artisan|garage|m[ée]nage|photograph|kin[ée]|th[ée]rap|toilett|r[ée]nov/i, 'On se voit ?', 'On se voit ?', 'C’est réservé.', 'Réserve'], ['acheter', /boutique|v[êe]tement|bijou|mode\b|shop|vente|cosm[ée]t|d[ée]co/i, 'Tu craques ?', 'Vous craquez ?', 'C’est commandé.', 'Collection']];
const genre = b => GENRES.find(g => g[1].test([b.metier, b.what].join(' '))) || ['outil', null, 'Tu essaies ?', 'Vous essayez ?', 'C’est réglé.', 'En ligne'];
function lignes(style, b, hook) {
  const v = b.tone === 'vous', g = genre(b), nom = court(b.name || 'Mon site', 26), quoi = maj(court(b.what || nom, 60)), t = trois(b).map(point), slog = point(maj(court(b.slogan || b.what || nom, 48))), fin = `${nom}. Le lien est en bio.`, h = point(coller(hook));
  if (style === 'affiche') return [h, point(quoi), ...t, v ? g[3] : g[2], fin];
  if (['magazine', 'clip', 'collage', 'plongeon', 'cases', 'ticket', 'depart', 'discussion', 'cartes', 'liquide'].includes(style)) return [h, `${nom}. ${slog}`, ...t, fin];
  return [h, `${nom}. ${point(maj(court(quoi, 40)))}`, 'Tout est au même endroit.', v ? 'Vous, vous soufflez.' : 'Toi, tu souffles.', g[4], fin];
}
const dire = L => L.join(' ').replace(/\u00a0/g, ' ').replace(/ ([?!:;»])/g, '$1');

/* ---------- détourage ---------- */
let ouvrier, n = 0; const attente = new Map(), faits = new Map(), ICI = new URL('./', document.currentScript.src).href;
const masque = px => new Promise((ok, non) => { if (!ouvrier) { ouvrier = new Worker(ICI + 'outils/detoure/ouvrier.mjs', { type: 'module' }); ouvrier.onmessage = e => { const a = attente.get(e.data.id); attente.delete(e.data.id); if (a) e.data.erreur ? a[1](Error(e.data.erreur)) : a[0](e.data.o); }; ouvrier.onerror = () => { attente.forEach(a => a[1](Error('ouvrier'))); attente.clear(); ouvrier = null; }; } const id = ++n, t = setTimeout(() => { attente.delete(id); non(Error('long')); }, 60000); attente.set(id, [o => { clearTimeout(t); ok(o); }, e => { clearTimeout(t); non(e); }]); ouvrier.postMessage({ id, px }, [px.buffer]); });
const image = src => new Promise(ok => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i.naturalWidth ? i : null); i.onerror = () => ok(null); i.src = src; });
/* → { photo, l, h, detour, genre } : genre 'personne' (posée sur le bas de la photo), 'objet' (isolé), 'rond', ou '' si le détourage n'est pas assez propre */
function analyser(src, detourer) {
  const c = src + (detourer ? '|d' : ''); if (faits.has(c)) return faits.get(c);
  const p = (async () => {
    const im = await image(src); if (!im) return null; const r = { photo: src, l: im.naturalWidth, h: im.naturalHeight, genre: '' }; if (!detourer) return r;
    try {
      const N = 320, a = document.createElement('canvas'), x = a.getContext('2d', { willReadFrequently: true }); a.width = a.height = N; x.drawImage(im, 0, 0, N, N); const d = x.getImageData(0, 0, N, N);
      const transparent = (() => { let k = 0; for (let i = 3; i < d.data.length; i += 4) if (d.data[i] < 20) k++; return k / (N * N) > .12; })(), m = transparent ? Uint8ClampedArray.from({ length: N * N }, (_, i) => d.data[i * 4 + 3]) : await masque(d.data.slice());
      let plein = 0, flou = 0, x0 = N, x1 = 0, y0 = N, y1 = 0; const bord = [0, 0, 0, 0]; for (let y = 0; y < N; y++) for (let q = 0; q < N; q++) { const v = m[y * N + q]; if (v > 40 && v < 215) flou++; if (v < 128) continue; plein++; x0 = Math.min(x0, q); x1 = Math.max(x1, q); y0 = Math.min(y0, y); y1 = Math.max(y1, y); if (q < 2) bord[0]++; if (q > N - 3) bord[1]++; if (y < 2) bord[2]++; if (y > N - 3) bord[3]++; }
      const part = plein / (N * N); if (part < .06 || part > .82 || flou / plein > .22 || bord[2] > 24) return r;
      /* le masque en grand, bords resserrés, puis la photo découpée dedans */
      for (let i = 0; i < N * N; i++) { d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = 0; d.data[i * 4 + 3] = Math.max(0, Math.min(255, (m[i] / 255 - .3) / .5 * 255)); } x.putImageData(d, 0, 0);
      const k = Math.min(1, 1500 / Math.max(r.l, r.h)), o = document.createElement('canvas'), w = o.width = Math.round(r.l * k), h = o.height = Math.round(r.h * k), y = o.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(a, 0, 0, w, h); y.globalCompositeOperation = 'source-in'; y.drawImage(im, 0, 0, w, h);
      const bas = bord[3] > 20, cotes = bord[0] + bord[1] > 30, lw = (x1 - x0 + 1) * r.l / N, lh = (y1 - y0 + 1) * r.h / N, aire = plein * (r.l / N) * (r.h / N) / (lw * lh);
      if (!bas && !cotes) { const e = document.createElement('canvas'); e.width = lw * k; e.height = lh * k; e.getContext('2d').drawImage(o, -x0 / N * w, -y0 / N * h); r.genre = Math.abs(lw / lh - 1) < .08 && Math.abs(aire - .785) < .045 ? 'rond' : 'objet'; r.objet = e.toDataURL('image/webp', .9); r.detour = o.toDataURL('image/webp', .9); }
      else if (bas && bord[0] + bord[1] < N * .9) { r.genre = 'personne'; r.detour = o.toDataURL('image/webp', .9); }
      return r;
    } catch (e) { console.warn('détourage', e); return r; }
  })(); faits.set(c, p); return p;
}

/* ---------- la fiche de chaque modèle ---------- */
const couleur = b => { const sat = h => { const q = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return (Math.max(...q) - Math.min(...q)) / 255; }, L = [b.c1, b.c2].filter(c => /^#[0-9a-f]{6}$/i.test(c || '')); return L.find(c => sat(c) > .2) || L[0] || '#5E5CE6'; };
const banque = b => (MVC.BANQUE[MVC.metier(b)] || MVC.BANQUE.pro).map(x => (window.MVC_BASE || '') + 'img/banque/' + x + '.webp');
/* ses photos d'abord ; la banque complète quand il y en a moins de trois */
const photos = b => { const l = (b.photos || []).map(p => typeof p === 'string' ? p : p && p.src).filter(Boolean); return [...new Set(l.length >= 3 ? l : l.concat(banque(b)))].slice(0, 7); };
/* l'accroche en groupes de mots qui se lisent d'un coup */
const groupes = (s, max = 5) => { const m = coller(s).split(' '); for (let n = 9; ; n += 2) { const g = []; for (const w of m) { const q = g.at(-1); if (q && (q + ' ' + w).length <= n) g[g.length - 1] = q + ' ' + w; else g.push(w); } if (g.length <= max) return g; } };
const ligs = (s, n) => { let l; do l = MVT.couper(net(s), n); while (l.some(x => x.length < 4) && --n > 0 && l.length > 1); return l.join('|'); }, nb = (s, l) => Math.max(1, Math.min(4, Math.ceil(coller(s).length / l)));
async function fiche(style, b, L, { detourer = true } = {}) {
  const A = (await Promise.all(photos(b).slice(0, 6).map((p, i) => analyser(p, detourer && style !== 'ciel' && i < 5)))).filter(Boolean), c1 = couleur(b), nom = court(b.name || 'Mon site', 26), url = b.url || nom, g = genre(b), logo = b.logo || '', base = { nom, url, c1, logo, dit: L }, met = maj(court(b.metier || g[5], 20)), t = trois(b);
  if (style === 'affiche') {
    const P = [...A].sort((x, y) => (y.genre === 'rond') * 2 + (y.genre === 'objet') - (x.genre === 'rond') * 2 - (x.genre === 'objet')), pt = L.slice(2, 5).map(net);
    return { ...base, nom: MVT.couper(nom, nom.length > 9 ? 2 : 1).join('|'), infos: [met, 'Lien en bio'], accroche: groupes(L[0]).join('|'), promesse: ligs(L[1], nb(L[1], 11)), plats: pt.map((x, i) => { const p = P[i % P.length]; return { nom: x, photo: p.objet || p.photo, entiere: p.photo, forme: p.objet ? p.genre : '' }; }), partage: ligs(L[5].replace(/\s*([?!])$/, '\u00a0$1'), 2), services: [...new Set([met, ...t.map(x => court(x, 18)), nom])].slice(0, 4), cta: url };
  }
  if (style === 'magazine') {
    const q = L[1].indexOf('. '), sig = net(q > 0 ? L[1].slice(q + 2) : L[1]), H = [...A].sort((x, y) => (y.genre === 'personne') * 2 + !!y.detour - (x.genre === 'personne') * 2 - !!x.detour), h = H.slice(0, Math.max(2, Math.min(3, H.filter(x => x.detour).length)));
    return { ...base, accroche: ligs(L[0], coller(L[0]).length > 30 ? 4 : 2).replace(/([^.?!])$/, (m) => /[?!]/.test(L[0].slice(-1)) ? m + '\u00a0' + L[0].slice(-1) : m), heros: h.map(x => ({ photo: x.photo, detour: x.detour })), photos: A.map(x => x.photo).slice(0, 5), points: L.slice(2, 5).map(net), geant: `${maj(met.replace(/^(boutique|vente|magasin|service|marque|cr[ée]ation) (de |d[’'])/i, ''))}|${g[5] === met ? nom : g[5]}`, signature: sig, infos: [met, 'Lien en bio'], cta: url };
  }
  if (['clip', 'collage', 'plongeon', 'cases', 'ticket', 'depart', 'discussion', 'cartes', 'liquide'].includes(style)) {
    const q = L[1].indexOf('. '), H = [...A].sort((x, y) => (y.genre === 'personne') * 2 + !!y.detour - (x.genre === 'personne') * 2 - !!x.detour), h = H.slice(0, 2);
    return { ...base, nom: MVT.couper(nom, nom.length > 9 ? 2 : 1).join('|'), accroche: groupes(L[0], 4).join('|'), heros: h.map(x => ({ photo: x.photo, detour: x.detour })), photos: [...H.slice(2), ...h].map(x => x.photo), points: L.slice(2, 5).map(net), signature: point(net(q > 0 ? L[1].slice(q + 2) : L[1])), infos: [met, 'Lien en bio'], cta: url };
  }
  const I = 'img/modeles/', pb = maj(court(b.pb || '', 28)), V = A.map(x => ({ photo: x.photo, x: .5, y: .4, z: .8, nom })), k = L[1].indexOf('. '), pr = net(k > 0 ? L[1].slice(k + 2) : L[1]);
  return { ...base, nuages: ['nuage1', 'nuage2', 'mer'].map(x => (window.MVC_BASE || '') + I + x + '.webp'), visages: V, accroche: ligs(L[0], nb(L[0], 17)).replace(/$/, /\?$/.test(L[0]) ? '\u00a0?' : '').replace(/\?\u00a0\?$/, '?'), alertes: ['Encore', 'Toujours', 'Ce soir', 'Et demain'].map(x => ({ nom: x, txt: pb || net(L[0]) })), promesse: pr, titre: ligs(L[2], 2), jour: nom, compte: '', creneaux: t.map((x, i) => ({ h: String(i + 1), quoi: '', nom: x })), bulles: t, bouton: court(b.bouton || 'Découvrir', 20), duo: /,/.test(L[3]) ? net(L[3]).replace(/,\s*/, ',|') : ligs(L[3], 2), rappel: `${nom}|${court(b.slogan || b.what || url, 36)}`, ok: L[4], oksous: url, cta: url, signature: maj(court(b.slogan || b.what || nom, 44)) };
}
async function film(style, b, L, format, mots, o) { return MVT.film(style, await fiche(style, b, L, o), format, mots && mots.length ? mots : null); }
/* le modèle proposé d'office : une application sur le téléphone, des photos en grand, sinon l'affiche */
const conseil = b => /barbi|barber|garage|\bauto|moto|sport|coach|fitness|muscu|boxe|\bdj\b|tatou|gaming|\bgym\b/i.test([b.metier, b.what].join(' ')) && (b.photos || []).length > 2 ? 'clip' : genre(b)[0] === 'outil' ? 'ciel' : (b.photos || []).length > 2 ? 'magazine' : 'affiche';
return { couleur, photos, trois, genre, court, maj, STYLES, conseil, est, lignes, dire, fiche, film, analyser };
})();
