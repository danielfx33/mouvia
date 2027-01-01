/* Carrousels de Mouvia (01/2027). Les mêmes mondes que les films : « L'affiche », « Le magazine », « Le clip ».
   Un carrousel est une seule grande fresque de 7 × 1080 px : photos, rubans et lumière passent d'une image à l'autre et donnent envie de glisser.
   Photos : celles du site du client si on les a (b.photos), sinon la banque libre de droits de son métier (Unsplash et Burst).
   MVC.cars(marque) → les textes. MVC.pret(marque) → photos prêtes. MVC.fin(marque) → sujets détourés. MVC.dessiner(ctx, marque, carrousel, image). */
(() => {
  const L = 1080, H = 1350, N = 7, M = 76;
  const BANQUE = {
    barbier: ['b21', 'b23', 'b29', 'b22', 'b26', 'b24', 'b27', 'b28', 'b25'], coach: ['c2', 'c5', 'c6', 'c4', 'c3', 'c7'],
    renovation: ['r8', 'r11', 'r13', 'r5', 'r4', 'r7'], mode: ['m1', 'm11', 'm9', 'm8', 'm4', 'm13', 'm12', 'm7'],
    pro: ['g2', 'g3', 'g5', 'g1']
  };
  const METIERS = [['barbier', /barbi|barber|coiff|barbe\b/i], ['coach', /coach sport|sporti|fitness|muscu|\bsport\b|\bgym\b|pilates|yoga/i], ['renovation', /r[ée]nov|artisan|plomb|peintre|peinture|ma[çc]on|[ée]lectrici|menuis|chantier|travaux|b[âa]timent|carrel/i], ['mode', /v[êe]tement|\bmode\b|sweat|t-?shirt|streetwear|pr[êe]t.[àa].porter|friperie/i]];
  const metier = b => { const t = [b.metier, b.what, b.name, b.who, b.pb].join(' '); return (METIERS.find(([, r]) => r.test(t)) || ['pro'])[0]; };

  /* ---- textes : rien d'inventé, tout vient de la marque ou de phrases neutres ---- */
  const de = x => (/^[aeiouyhàâéèêëîïôûœ]/i.test(x) ? 'd’' : 'de ') + x;
  const cars = (b, parler = (_, t) => t) => {
    const t = MVF.trois(b), g = MVF.genre(b), ask = b.tone === 'vous' ? g[3] : g[2], cap = MVF.maj, quoi = cap(MVF.court(b.what || b.name, 64));
    return [
      { nom: '3 bonnes raisons', g: 'affiche', s: ['3 bonnes raisons', ...t, quoi, ask, 'Lien en bio'] },
      { nom: 'La présentation', g: 'magazine', s: [b.name, quoi, ...t, cap(MVF.court(b.metier || g[5], 20)), 'Lien en bio'] },
      { nom: 'Le problème', g: 'clip', s: [`${cap(MVF.court(b.pb || 'Perdre du temps', 46))}, encore ?`, `Si tu fais partie des ${MVF.court(b.who || 'curieux', 34)}, tu connais.`, 'Il y a plus simple.', t[0], t[1], t[2], 'Lien en bio'] },
      { nom: 'C’est pour toi si', g: 'affiche', v: 1, s: ['C’est pour toi si…', `Tu fais partie des ${MVF.court(b.who || 'curieux', 34)}`, `Tu en as marre ${de(MVF.court(b.pb || 'perdre du temps', 42))}`, `Tu cherches ${MVF.court(b.what || b.name, 52)}`, 'Tu as coché les trois ?', 'Alors viens voir.', 'Lien en bio'] }
    ].map(c => ({ ...c, s: c.s.map((x, i) => c.g === 'magazine' && !i ? x : parler(b, x)) }));
  };

  /* ---- photos ---- */
  const cache = new Map(), cle = b => JSON.stringify(MVF.photos(b)), vu = b => cache.get(cle(b));
  const O = () => MVT.outils;
  const pret = b => { const k = cle(b); if (!cache.has(k)) { const e = { P: [] }; cache.set(k, e); e.pret = Promise.all([O().polices(), ...MVF.photos(b).map(async (src, i) => { const im = await O().charger(src); if (im) e.P[i] = { im, src }; }), (async () => { e.logo = b.logo ? await O().charger(b.logo) : null; })()]).then(() => { e.P = e.P.filter(Boolean); }); } return cache.get(k).pret; };
  /* le détourage vient après : le carrousel s'affiche tout de suite, les sujets découpés arrivent ensuite */
  const fin = b => pret(b).then(() => { const e = vu(b); return e.fin ||= Promise.all(e.P.slice(0, 4).map(async p => { const a = await MVF.analyser(p.src, true); if (!a) return; p.genre = a.genre; p.d = a.detour ? await O().charger(a.detour) : null; p.o = a.objet ? await O().charger(a.objet) : null; if (p.d) { const q = O().toile(40, 40); q.x.drawImage(p.d, 0, 0, 40, 40); const t = q.x.getImageData(0, 0, 40, 40).data; let m = 0, n = 0, y0 = 40; for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++) if (t[(y * 40 + x) * 4 + 3] > 128) { m += x; n++; y0 = Math.min(y0, y); } p.cx = n ? (m / n + .5) / 40 : .5; p.haut = y0 / 40; } })); });

  const SCENES = {};
  function dessiner(x, b, c, k) {
    const e = vu(b) || { P: [] }; x.save(); x.beginPath(); x.rect(0, 0, L, H); x.clip(); x.textBaseline = 'alphabetic'; SCENES[c.g](x, b, c, k, e); x.restore();
  }
  /* écrit une phrase en n lignes qui tiennent dans une boîte ; renvoie { s, h, l } */
  const mise = (P, t, w, h, max, { ls = -.035, il = 1, ey = 1, n = 6 } = {}) => { const { taille, large } = O(); let best = null; for (let i = 1; i <= n; i++) { const l = MVT.couper(t, i); if (l.length < i) break; const s = Math.min(max, h / (i * il * ey * P.cap), ...l.map(u => taille(P, u, w, 1e4, ls))); if (!best || s > best.s * 1.04) best = { s, l, pas: s * il * ey * P.cap }; } best.h = best.pas * best.l.length - (il - 1) * best.s * ey * P.cap; return best; };
  const ecrire = (c, P, t, x, y, w, h, coul, max = 1e4, o = {}) => { const { ls = -.035, ey = 1, al = 'g', v = 'h' } = o, il = (o.il || 1.16) + (P === O().AFF && /[ÀÂÄÉÈÊËÎÏÔÖÙÛÜ,]/.test(t) ? .22 : 0), m = mise(P, t, w, h, max, { ls, il, ey, n: o.n }), y0 = v === 'b' ? y + h - m.h : v === 'm' ? y + (h - m.h) / 2 : y; m.l.forEach((u, i) => O().ligne(c, P, m.s, u, al === 'c' ? x + w / 2 : al === 'd' ? x + w : x, y0 + P.cap * m.s * ey + i * m.pas, typeof coul === 'function' ? coul(i) : coul, { al, ls, ey })); return { bas: y0 + m.h, haut: y0, s: m.s, n: m.l.length }; };
  const cadre = (c, p, x, y, w, h, z = 1.02, px = .5, py = .38) => { const { toile, remplir } = O(); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); if (p) remplir(c, p.im, x, y, w, h, z, p.cx ? O().mix(.5, p.cx, .8) : px, py); else { c.fillStyle = 'rgba(128,128,140,.25)'; c.fillRect(x, y, w, h); } c.restore(); };
  const fleche = (c, x, y, r, f, t) => { c.save(); c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = t; c.lineWidth = r * .15; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - r * .4, y); c.lineTo(x + r * .4, y); c.moveTo(x + r * .08, y - r * .32); c.lineTo(x + r * .4, y); c.lineTo(x + r * .08, y + r * .32); c.stroke(); c.restore(); };
  const X = i => i * L, fond = (c, i, f, n = 1) => { c.fillStyle = f; c.fillRect(X(i) - .5, 0, L * n + 1, H); };

  /* ============ 1. L'affiche : aplats, lettres énormes, le sujet à cheval sur deux images ============ */
  SCENES.affiche = (c, b, K0, k, e) => {
    const { aplats, AFF, PET, TIG, HAUT, large, ligne, taille, pave, remplir, eclairer, toile, poserLogo } = O(), T = K0.s.map(HAUT), A = aplats(MVF.couleur(b)), nom = HAUT(MVF.court(b.name, 26)), tn = A.t || A.b;
    /* [fond, texte] de chaque image */
    const C = K0.v ? [[A.c, A.d], [A.a, A.b], [A.d, A.t || A.c], [A.b, A.a], [A.a, A.b], [A.c, A.d], [A.d, A.t || A.c]] : [[A.a, A.b], [A.c, A.d], [A.d, A.t || A.c], [A.b, A.a], [A.c, A.d], [A.b, A.a], [A.a, A.b]];
    const ordre = [...e.P].sort((p, q) => (q.genre === 'rond') * 3 + !!q.o * 2 + !!q.d - (p.genre === 'rond') * 3 - !!p.o * 2 - !!p.d), ph = i => ordre[(i + (K0.v ? 1 : 0)) % (ordre.length || 1)];
    c.translate(-X(k), 0); for (let i = 0; i < N; i++) fond(c, i, C[i][0]);
    /* le sujet : détouré s'il l'est, sinon une pastille ronde cerclée */
    const sujet = (p, x, y, r, a = 0) => { if (x + r * 1.3 < X(k) || x - r * 1.3 > X(k + 1)) return; c.save(); c.translate(x, y); c.rotate(a); const o = p && (p.o); c.shadowColor = 'rgba(20,8,0,.42)'; c.shadowBlur = 60; c.shadowOffsetY = 34; if (o) { const q = r * 2.1 / Math.hypot(o.width, o.height) * 1.12; c.filter = eclairer(o); c.drawImage(o, -o.width * q / 2, -o.height * q / 2, o.width * q, o.height * q); } else { c.fillStyle = A.t || A.b; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.shadowColor = 'transparent'; c.beginPath(); c.arc(0, 0, r * .955, 0, 7); c.clip(); c.rotate(-a); if (p) { c.filter = eclairer(p.im); remplir(c, p.im, -r, -r, 2 * r, 2 * r, 1.04, p.cx || .5, p.haut != null ? Math.min(.5, p.haut + .28) : .36); } } c.restore(); };
    /* un texte qui tourne autour du sujet */
    const anneau = (t, x, y, r, s, coul, a0 = 0) => { if (x + r + s < X(k) || x - r - s > X(k + 1)) return; const u = t + '  •  '; s = Math.min(s, s * 2 * Math.PI * r / large(AFF, s, u, .02)); const w = large(AFF, s, u, .02), n = Math.max(1, Math.floor(2 * Math.PI * r / w + .01)), q = 2 * Math.PI * r / (n * w); c.save(); c.beginPath(); c.rect(X(2), 0, L, H); c.clip(); c.translate(x, y); c.rotate(a0); for (let j = 0; j < n; j++) for (const l of u) { const d = (large(AFF, s, l) + .02 * s) * q / r; c.rotate(d / 2); ligne(c, AFF, s, l, 0, -r, coul, {}); c.rotate(d / 2); } c.restore(); };
    const gros = (i, t, y, h, o = {}) => ecrire(c, AFF, t, X(i) + M, y, L - 2 * M, h, C[i][1], 330, { ey: 1.3, il: 1.17, ...o });
    const pied = i => { ligne(c, PET, 30, nom, X(i) + M, H - 62, C[i][1], { al: 'g' }); ligne(c, PET, 30, `${i + 1}/${N}`, X(i) + L - M, H - 62, C[i][1], { al: 'd' }); };
    /* 1 : la couverture, le texte remplit tout le haut */
    gros(0, T[0], M + 6, 650); pied(0); sujet(ph(0), X(1) - 120, 985, 335, -.12); fleche(c, M + 62, H - 215, 62, C[0][1], C[0][0]);
    /* 2 à 4 : une idée par image */
    { const r = gros(1, T[1], 120, 470, { al: 'd' }); } pied(1); if (!K0.v) ligne(c, AFF, 420, '1', X(2) - M + 10, H - 200, C[1][1], { al: 'd', ls: -.05 }); else coche(X(2) - M - 110, H - 320, 110, C[1][1], C[1][0]);
    anneau(T[2], X(2) + L / 2, 560, 400, 74, C[2][1]); anneau(T[2], X(2) + L / 2, 560, 510, 74, C[2][1], .7); c.save(); c.globalAlpha = .45; anneau(T[2], X(2) + L / 2, 560, 620, 74, C[2][1], 1.5); c.restore(); sujet(ph(1), X(2) + L / 2, 560, 330, .1); { const g = c.createLinearGradient(0, 860, 0, 1010); g.addColorStop(0, O().rgba(C[2][0], 0)); g.addColorStop(1, C[2][0]); c.fillStyle = g; c.fillRect(X(2), 860, L, H - 860); } gros(2, T[2], 985, 220, { v: 'm' }); pied(2);
    gros(3, T[3], 120, 430); sujet(ph(2), X(4) - 40, 930, 330, .14); if (!K0.v) ligne(c, AFF, 420, '3', X(3) + M - 14, H - 200, C[3][1], { al: 'g', ls: -.05 }); else coche(X(3) + M + 110, H - 320, 110, C[3][1], C[3][0]); pied(3);
    /* 5 : ce que fait la marque */
    gros(4, T[4], 120, 520, { al: 'd' }); pied(4);
    /* 6 : les bandes, comme un mur d'affiches */
    { const mots = [nom, T[1], T[2], T[3], nom, T[1]].map(t => t.length > 24 ? nom : t), hb = H / 7; for (let j = 0; j < 7; j++) { if (j === 3) continue; const q = [[A.a, A.b], [A.c, A.d], [A.d, A.t || A.c], [A.b, A.a]][(j + (j > 3 ? 1 : 0)) % 4], s = hb * .66 / AFF.cap, t = mots[j % 6], w = large(AFF, s, t, -.02) + s * 1.1; c.save(); c.beginPath(); c.rect(X(5), j * hb, L, hb + 1); c.clip(); c.fillStyle = q[0]; c.fillRect(X(5), j * hb, L, hb + 1); for (let u = X(5) - (j * 263) % w; u < X(6); u += w) { ligne(c, AFF, s, t, u, j * hb + hb * .83, q[1], { al: 'g', ls: -.02 }); sujet(ph(j), u + w - s * .55, j * hb + hb / 2, hb * .36, .2 * (j % 2 ? 1 : -1)); } c.restore(); } c.fillStyle = C[5][1]; c.fillRect(X(5), 3 * hb - 60, L, hb + 120); ecrire(c, AFF, T[5], X(5) + M, 3 * hb - 30, L - 2 * M, hb + 60, C[5][0], 260, { ey: 1.15, v: 'm', al: 'c', n: 1 }); }
    /* 7 : le nom, le lien, le sujet */
    { let y = M + 6; if (e.logo) { poserLogo(c, e.logo, X(6) + M, y, 120, A.a); y += 160; } const r = ecrire(c, AFF, nom, X(6) + M, y, L - 2 * M, e.logo ? 330 : 430, C[6][1], 330, { ey: 1.3, il: 1.13, n: 3 }), u = b.url || T[6], s = Math.min(50, taille(TIG, u, L - 2 * M - 120, 50, -.02)), w = large(TIG, s, u, -.02) + 96; pave(c, X(6) + M, r.bas + 46, w, 108, 54, C[6][1]); ligne(c, TIG, s, u, X(6) + M + 48, r.bas + 46 + 54 + s * .36, C[6][0], { al: 'g', ls: -.02 }); if (w < 620) ligne(c, PET, 32, T[6], X(6) + M + w + 34, r.bas + 111, C[6][1], { al: 'g' }); sujet(ph(0), X(6) + L / 2 + 40, H - 190, 400, .08); }
    void tn;
  };
  const coche = (c0 => (x, y, r, f, t) => { const c = c0.c; c.save(); c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = t; c.lineWidth = r * .24; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - r * .42, y + r * .04); c.lineTo(x - r * .1, y + r * .34); c.lineTo(x + r * .46, y - r * .32); c.stroke(); c.restore(); })(SCENES);

  /* ============ 2. Le magazine : du papier, de l'italique, la photo commande ============ */
  SCENES.magazine = (c, b, K0, k, e) => {
    const { versLch, lch, cl, mix, AFF, PET, ITA, HAUT, taille, large, ligne, remplir, poserLogo } = O(), T = K0.s, [L0, C0, H0] = versLch(MVF.couleur(b)), vif = L0 > .78 && C0 > .1, CH = C0 < .035 ? '#1B1916' : vif ? MVF.couleur(b) : lch(cl(L0, .3, .5), C0, H0), SC = vif ? '#141210' : '#F4F1EB', PAP = '#F4F1EB', ENC = '#141210', BL = '#FFFFFF', nom = HAUT(MVF.court(b.name, 26)), met = MVF.maj(MVF.court(b.metier || MVF.genre(b)[5], 20));
    const P = [...e.P].sort((p, q) => (q.genre === 'personne') * 2 + !!q.d - (p.genre === 'personne') * 2 - !!p.d), ph = i => P[i % (P.length || 1)], coins = (i, f, g = met, d = `${String(i + 1).padStart(2, '0')}`) => { ligne(c, PET, 27, g, X(i) + M * .8, M * .8 + 20, f, { al: 'g' }); ligne(c, PET, 27, d, X(i) + L - M * .8, M * .8 + 20, f, { al: 'd' }); };
    c.translate(-X(k), 0); for (let i = 0; i < N; i++) fond(c, i, PAP);
    /* 1 : la photo en entier, le nom passe derrière la personne quand il reste lisible */
    { const p = ph(0), sN = taille(AFF, nom, L - 2 * M * .8, 1e4, -.045), ey = Math.min(2.2, 250 / (sN * AFF.cap)), hn = sN * AFF.cap * ey, yn = M * 1.6 + hn + 30; const px = p?.cx ? mix(.5, p.cx, .8) : .5, py = .42; if (p) remplir(c, p.im, 0, 0, L, H, 1.04, px, py); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(10,8,6,.42)'); g.addColorStop(.4, 'rgba(10,8,6,0)'); g.addColorStop(.66, 'rgba(10,8,6,0)'); g.addColorStop(1, 'rgba(10,8,6,.55)'); c.fillStyle = g; c.fillRect(0, 0, L, H);
      const der = (() => { if (!p?.d) return false; const q = O().toile(108, 135); q.x.scale(.1, .1); remplir(q.x, p.d, 0, 0, L, H, 1.04, px, py); const d = q.x.getImageData(8, Math.max(0, (yn - hn) / 10), 92, hn / 10).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 128) n++; return n * 4 / d.length < .46; })();
      const r = ecrire(c, ITA, T[1], M * .8, H - 330, L * .76, 260, BL, 92, { ls: -.02, il: 1.42, v: 'b' }); ligne(c, AFF, sN, nom, L / 2, der ? yn : r.haut - 70, BL, { ls: -.045, ey }); if (der) remplir(c, p.d, 0, 0, L, H, 1.04, px, py); if (der) { c.fillStyle = g; c.fillRect(0, H * .6, L, H * .4); ecrire(c, ITA, T[1], M * .8, H - 330, L * .76, 260, BL, 92, { ls: -.02, il: 1.42, v: 'b' }); } coins(0, BL); fleche(c, L - M * .8 - 44, H - 116, 44, BL, ENC); }
    /* 2 et 3 : une photo panoramique passe d'une image à l'autre */
    { coins(1, ENC); const p = ph(1); cadre(c, p, X(1) + 430, 470, 1200, 690, 1.02, .5, .38); ecrire(c, ITA, T[2], X(1) + M * .8, 150, L - 2 * M, 270, ENC, 190, { ls: -.025, il: 1.3 }); ligne(c, AFF, 250, '1', X(1) + M * .8 - 8, H - 96, CH, { al: 'g' }); ligne(c, PET, 27, b.url || '', X(2) - M * .8, H - 96, ENC, { al: 'd' });
      coins(2, ENC); cadre(c, ph(2), X(2) + 620, 150, L - 620, 480, 1.05, .5, .4); ecrire(c, ITA, T[3], X(2) + M * .8, 150, 480, 270, ENC, 150, { ls: -.025, il: 1.3 }); ligne(c, AFF, 250, '2', X(3) - M * .8, H - 96 - 60, CH, { al: 'd' }); }
    /* 4 : la photo pleine page */
    { const p = ph(3); cadre(c, p, X(3), 0, L, H, 1.06, .5, .4); const g = c.createLinearGradient(0, H * .45, 0, H); g.addColorStop(0, 'rgba(10,8,6,0)'); g.addColorStop(1, 'rgba(10,8,6,.66)'); c.fillStyle = g; c.fillRect(X(3), 0, L, H); c.fillStyle = 'rgba(10,8,6,.14)'; c.fillRect(X(3), 0, L, H); ecrire(c, ITA, T[4], X(3) + M * .8, H - 480, L - 2 * M, 400, BL, 220, { ls: -.025, il: 1.28, v: 'b' }); coins(3, BL); }
    /* 5 : la planche, trois fenêtres et la phrase */
    { coins(4, ENC); cadre(c, ph(0), X(4) + M * .8, 150, 560, 700, 1.15, .5, .36); cadre(c, ph(2), X(4) + M * .8 + 590, 150, L - 2 * M * .8 - 590, 335, 1.1); cadre(c, ph(1), X(4) + M * .8 + 590, 515, L - 2 * M * .8 - 590, 335, 1.3); ecrire(c, ITA, T[1], X(4) + M * .8, 920, L - 2 * M * .8, 330, ENC, 128, { ls: -.022, il: 1.36 }); }
    /* 6 : l'aplat, le mot géant derrière la personne */
    { fond(c, 5, CH); const s = HAUT(T[5]), a = taille(AFF, s, L * 1.16, 1e4, -.04), ey = Math.min(2.4, 300 / (a * AFF.cap)), h = a * AFF.cap * ey, w = large(AFF, a, s, -.04) + a * .3; c.save(); c.beginPath(); c.rect(X(5), 0, L, H); c.clip(); [0, 1, 2, 3].forEach(j => { c.globalAlpha = j % 2 ? .24 : 1; for (let q = -1; q < 2; q++) ligne(c, AFF, a, s, X(5) - 60 - (j * 210) % w + q * w, 150 + (j + 1) * h + j * 34, SC, { al: 'g', ls: -.04, ey }); }); c.globalAlpha = 1; const p = P.find(p => p.d) || null; if (p) { const z = Math.max(H * .74 / p.d.height, L * .8 / p.d.width), ww = p.d.width * z; c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 60; c.drawImage(p.d, X(5) + L / 2 - ww * mix(.5, p.cx, .85), H - p.d.height * z + 4, ww, p.d.height * z); } else { c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 60; c.fillStyle = PAP; c.fillRect(X(5) + 190, 400, 700, 800); c.shadowColor = 'transparent'; cadre(c, ph(0), X(5) + 190, 400, 700, 800, 1.06); } c.restore(); coins(5, SC); }
    /* 7 : la signature */
    { coins(6, ENC, met, T[6]); cadre(c, ph(0), X(6) + 300, 170, 480, 600, 1.06, .5, .36); if (e.logo) poserLogo(c, e.logo, X(6) + L / 2 - 50, 720, 100, CH); const r = ecrire(c, ITA, T[1], X(6) + M, 850, L - 2 * M, 130, ENC, 74, { ls: -.015, il: 1.42, al: 'c', v: 'm', n: 2 }); ligne(c, PET, 36, b.url || '', X(6) + L / 2, r.bas + 74, ENC, {}); const sN = taille(AFF, nom, L - 2 * M * .8, 1e4, -.045), ey = Math.min(2.1, 190 / (sN * AFF.cap)); ligne(c, AFF, sN, nom, X(6) + L / 2, H - M * .8, ENC, { ls: -.045, ey }); }
  };

  /* ============ 3. Le clip : la nuit, un néon de la couleur de la marque court d'une image à l'autre ============ */
  SCENES.clip = (c, b, K0, k, e) => {
    const { versLch, lch, cl, mix, rgba, AFF, PET, TIG, TIT, HAUT, taille, large, ligne, pave, remplir, toile, poserLogo, hasard } = O(), T = K0.s.map(HAUT), [L0, C0, H0] = versLch(MVF.couleur(b)), gris = C0 < .035, NU = '#0B0A0C', BL = '#F7F4EF', C1 = gris ? BL : lch(cl(L0, .56, .84), Math.max(C0, .14), H0), SB = gris || L0 > .72 ? NU : '#FFFFFF', nom = HAUT(MVF.court(b.name, 26)), met = MVF.maj(MVF.court(b.metier || MVF.genre(b)[5], 20));
    const P = [...e.P].sort((p, q) => (q.genre === 'personne') * 2 + !!q.d - (p.genre === 'personne') * 2 - !!p.d), ph = i => P[i % (P.length || 1)];
    c.translate(-X(k), 0); for (let i = 0; i < N; i++) fond(c, i, NU);
    const photo = (p, x, y, w, h, z = 1.04, py = .4, px) => { if (x + w < X(k) || x > X(k + 1)) return; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); if (p) { c.filter = 'contrast(1.1) saturate(1.06) brightness(.97)'; remplir(c, p.im, x, y, w, h, z, px ?? (p.cx ? mix(.5, p.cx, .8) : .5), py); c.filter = 'none'; if (!gris) { c.globalCompositeOperation = 'soft-light'; c.fillStyle = rgba(C1, L0 > .72 ? .14 : .26); c.fillRect(x, y, w, h); } } c.restore(); };
    const ombre = (i, y0, y1, a) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(11,10,12,0)'); g.addColorStop(1, `rgba(11,10,12,${a})`); c.fillStyle = g; c.fillRect(X(i), Math.min(y0, y1), L, Math.abs(y1 - y0) + 1); };
    const coins = (i, f = BL) => { ligne(c, PET, 27, met, X(i) + M * .8, M * .8 + 20, f, { al: 'g' }); ligne(c, PET, 27, `${i + 1} / ${N}`, X(i) + L - M * .8, M * .8 + 20, f, { al: 'd' }); };
    /* rubans penchés */
    const ruban = (t, i, y, a) => { const l = MVT.couper(t, t.length > 11 ? 2 : 1), s = Math.min(215, ...l.map(u => taille(AFF, u, L * .76, 1e4, -.03))), ey = 1.25, h = s * AFF.cap * ey * 1.62; l.forEach((u, j) => { const w = large(AFF, s, u, -.03) + s * .62; c.save(); c.translate(X(i) + L / 2 + (l.length > 1 ? (j ? 1 : -1) * Math.min(46, (L - w) / 2) : 0), y + (j - (l.length - 1) / 2) * h * 1.03); c.rotate(a); c.fillStyle = j ? BL : C1; c.fillRect(-w / 2, -h / 2, w, h); ligne(c, AFF, s, u, 0, s * AFF.cap * ey / 2, j ? NU : SB, { ls: -.03, ey }); c.restore(); }); };
    const fendre = (i, p, q, f0, d) => { [[p, 0], [q, 1]].forEach(([h, n]) => { c.save(); c.beginPath(); if (n) { c.moveTo(X(i), f0 + d); c.lineTo(X(i) + L, f0 - d); c.lineTo(X(i) + L, H); c.lineTo(X(i), H); } else { c.moveTo(X(i), 0); c.lineTo(X(i) + L, 0); c.lineTo(X(i) + L, f0 - d); c.lineTo(X(i), f0 + d); } c.closePath(); c.clip(); photo(h, X(i), n ? f0 - Math.abs(d) : 0, L, n ? H - f0 + Math.abs(d) : f0 + Math.abs(d), 1.06); c.restore(); }); c.fillStyle = 'rgba(11,10,12,.16)'; c.fillRect(X(i), 0, L, H); };
    /* 1 : la photo en tranches décalées, l'accroche */
    { const n = 9, al = hasard(31); for (let j = 0; j < n; j++) { const y = H * j / n; c.save(); c.beginPath(); c.rect(0, y, L, H / n + 1); c.clip(); const d = (j % 2 ? 1 : -1) * (al() * 46) * (j === 2 || j === 5 || j === 3 ? 1.9 : .25); photo(ph(0), d - 90, 0, L + 180, H, 1.05, .42); c.restore(); } ombre(0, H * .3, H, .94); ecrire(c, AFF, T[0], M * .8, H - 640, L - 2 * M * .8, 540, BL, 210, { ey: 1.4, il: 1.18, v: 'b' }); coins(0); }
    /* 2 : le constat, sur le noir, la photo arrive par le bord */
    { photo(ph(1), X(1), 560, L, H - 560, 1.05, .35); ombre(1, 940, 555, 1); ombre(1, 1000, H, .6); ecrire(c, AFF, T[1], X(1) + M * .8, 150, L - 2 * M * .8, 440, BL, 170, { ey: 1.35, il: 1.19 }); coins(1); }
    /* 3 et 4 : la couleur de la marque, le nom en boucle, le sujet à cheval sur les deux images */
    { const p = P.find(p => p.d); fond(c, 2, C1); { const g = c.createRadialGradient(X(2) + L / 2, 600, 0, X(2) + L / 2, 600, 1000); g.addColorStop(0, rgba(gris ? '#FFFFFF' : lch(.86, .1, H0), .5)); g.addColorStop(.55, rgba(C1, 0)); g.addColorStop(1, 'rgba(11,10,12,.45)'); c.fillStyle = g; c.fillRect(X(2), 0, L, H); } c.save(); c.beginPath(); c.rect(X(2), 0, L, H); c.clip(); const s = 150 / AFF.cap / 1.25, w = large(AFF, s, nom, -.04) + s * .45; for (let j = 0; j < 7; j++) { c.globalAlpha = j % 2 ? .2 : 1; for (let q = X(2) - (j * 317) % w; q < X(3); q += w) ligne(c, AFF, s, nom, q, 270 + j * 176, SB, { al: 'g', ls: -.04, ey: 1.25 }); } c.globalAlpha = 1; if (p) { const z = Math.max(H * .62 / p.d.height, L * .86 / p.d.width), ww = p.d.width * z; c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 70; c.drawImage(p.d, X(2) + L / 2 - ww * mix(.5, p.cx, .85), H - p.d.height * z + 4, ww, p.d.height * z); } else { c.save(); c.translate(X(2) + L / 2, 760); c.rotate(-.05); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 80; c.fillRect(-340, -400, 680, 800); c.shadowColor = 'transparent'; c.beginPath(); c.rect(-340, -400, 680, 800); c.clip(); if (ph(0)) remplir(c, ph(0).im, -340, -400, 680, 800, 1.05, .5, .4); c.restore(); } c.shadowColor = 'transparent'; ombre(2, H * .68, H, .92); ecrire(c, TIG, K0.s[2], X(2) + M * .8, H - 190, L - 2 * M * .8, 110, BL, 104, { al: 'c', v: 'b', n: 1, ls: -.035 }); c.restore(); coins(2, SB); }
    fendre(3, ph(1), ph(2), 690, 96); ruban(T[3], 3, 690, -Math.atan2(192, L)); coins(3);
    fendre(4, ph(3), ph(0), 620, -96); ruban(T[4], 4, 620, Math.atan2(192, L)); coins(4);
    /* 6 : le mur */
    { const j = 14, cw = (L - 3 * j) / 2, ch = (H - 4 * j) / 3; [[0, 2], [1, 1], [2, 't'], [3, 0], [4, 3], [5, 'n']].forEach(([q, v]) => { const x = X(5) + j + (q % 2) * (cw + j), y = j + Math.floor(q / 2) * (ch + j); if (typeof v === 'number') return photo(ph(v), x, y, cw, ch, 1.12); c.fillStyle = v === 't' ? C1 : BL; c.fillRect(x, y, cw, ch); ecrire(c, AFF, v === 't' ? T[5] : nom, x + 34, y + 34, cw - 68, ch - 68, v === 't' ? SB : NU, 190, { ey: 1.5, il: 1.14, v: 'm', al: 'c' }); }); }
    /* 7 : la signature */
    { photo(ph(0), X(6), 0, L, H * .68, 1.04, .42); ombre(6, H * .26, H * .685, 1); coins(6); const u = b.url || T[6], s = Math.min(50, taille(TIG, u, L - 2 * M * .8 - 110, 50, -.02)), w = large(TIG, s, u, -.02) + 92, yb = H - M * .8 - 104; const r = ecrire(c, AFF, nom, X(6) + M * .8, yb - 420, L - 2 * M * .8, 370, BL, 300, { ey: 1.5, il: 1.12, v: 'b', n: 3 }); pave(c, X(6) + M * .8, yb, w, 104, 52, C1); ligne(c, TIG, s, u, X(6) + M * .8 + 46, yb + 52 + s * .36, SB, { al: 'g', ls: -.02 }); if (w < 700) ligne(c, PET, 32, K0.s[6], X(6) + M * .8 + w + 32, yb + 63, BL, { al: 'g' }); if (e.logo) poserLogo(c, e.logo, X(6) + M * .8, r.haut - 190, 120, C1); SCENES.yn = r.haut - 42; }
    /* le néon : il traverse toute la fresque */
    { const yf = SCENES.yn, PT = [[-60, 620], [X(1) - 200, 655], [X(1) + 300, 640], [X(2), 640], null, [X(3) - 60, 690 + 96 * (1 + 120 / L)], [X(4), 690 - 96], [X(4), 620 - 96], [X(5) + 60, 620 + 96 * (1 + 120 / L)], null, [X(6) + M * .8, yf], [X(7) - M * .8, yf]]; let d = true; c.save(); c.lineCap = c.lineJoin = 'round'; const trace = () => { c.beginPath(); d = true; PT.forEach(p => { if (!p) { d = true; return; } if (d) c.moveTo(...p); else c.lineTo(...p); d = false; }); c.stroke(); }; c.beginPath(); void d;
      /* il passe derrière les rubans : on ne le redessine pas sur eux */
      c.save(); c.beginPath(); c.rect(X(0), 0, L * 2, H); c.rect(X(6), 0, L, H); c.clip(); c.globalCompositeOperation = 'screen'; c.shadowColor = C1; c.shadowBlur = 70; c.strokeStyle = C1; c.lineWidth = 11; trace(); trace(); c.restore(); c.save(); c.beginPath(); c.rect(X(0), 0, L * 2, H); c.rect(X(6), 0, L, H); c.clip(); c.strokeStyle = '#fff'; c.lineWidth = 5; trace(); c.restore(); c.restore(); }
    void TIT; void toile;
  };
  const dessinerC = (x, b, c, k) => { SCENES.c = x; dessiner(x, b, c, k); };
  window.MVC = { L, H, N, cars, dessiner: dessinerC, pret, fin, metier, BANQUE };
})();
