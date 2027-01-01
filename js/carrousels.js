/* Carrousels de Mouvia (01/2027) : 5 modèles de 7 images, avec de vraies photos.
   Un carrousel est une seule grande fresque de 7 × 1080 px : les photos passent d'une image à l'autre et donnent envie de glisser.
   Photos : celles du site du client si on les a (b.photos), sinon la banque libre de droits (Unsplash) de son métier. */
(() => {
  const L = 1080, H = 1350, N = 7, M = 84, POL = 'Inter, system-ui, sans-serif', ENCRE = '#1D1D1F';
  const BANQUE = {
    barbier: ['b5', 'b13', 'b12', 'b16', 'b15', 'b18', 'b17'], coach: ['c2', 'c5', 'c6', 'c4', 'c3', 'c7'],
    renovation: ['r8', 'r11', 'r13', 'r5', 'r4', 'r7'], mode: ['m1', 'm11', 'm9', 'm8', 'm4', 'm13', 'm12', 'm7'],
    pro: ['g2', 'g3', 'g5', 'g1']
  };
  /* photos du « avant » : le moment pénible, seulement là où on en a de justes */
  const PENIBLE = { pro: ['g14', 'g17', 'g15', 'g18'], renovation: ['r10', 'r3'] };
  const METIERS = [['barbier', /barbi|barber|coiff|barbe\b/i], ['coach', /coach sport|sporti|fitness|muscu|\bsport\b|\bgym\b|pilates|yoga/i], ['renovation', /r[ée]nov|artisan|plomb|peintre|peinture|ma[çc]on|[ée]lectrici|menuis|chantier|travaux|b[âa]timent|carrel/i], ['mode', /v[êe]tement|\bmode\b|sweat|t-?shirt|streetwear|pr[êe]t.[àa].porter|friperie/i]];
  const metier = b => { const t = [b.metier, b.what, b.name, b.who, b.pb].join(' '); return (METIERS.find(([, r]) => r.test(t)) || ['pro'])[0]; };

  /* ---- couleurs ---- */
  const rvb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  const mel = (h, p) => '#' + rvb(h).map(v => Math.round(v + (255 - v) * p).toString(16).padStart(2, '0')).join('');
  const lum = h => rvb(h).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
  const cr = (a, z) => { const [p, q] = [lum(a), lum(z)].sort((x, y) => y - x); return (p + .05) / (q + .05); };
  const sur = h => cr('#FFFFFF', h) >= 4 ? '#FFFFFF' : ENCRE;
  const vif = (fond, b) => [b.c1, b.c2].filter(c => c.toLowerCase() !== ENCRE.toLowerCase()).find(c => cr(c, fond) >= 3) || sur(fond);

  /* ---- images ---- */
  const cache = {};
  const charger = src => cache[src] || (cache[src] = new Promise(ok => { const i = new Image(); if (/^https?:/.test(src) && !src.startsWith(location.origin)) i.crossOrigin = 'anonymous'; i.onload = () => { cache[src].img = i; ok(i); }; i.onerror = () => ok(null); i.src = src; }));
  const adr = n => (window.MVC_BASE || '') + 'img/banque/' + n + '.webp';
  const siennes = b => (Array.isArray(b.photos) ? b.photos : []).map(p => typeof p === 'string' ? p : p && p.src).filter(u => u && !(cache[u] && cache[u].fini && !cache[u].img));
  /* au moins 3 photos du client : on ne met que les siennes ; sinon on complète avec la banque */
  const sources = b => { const l = siennes(b); return l.length >= 3 ? l : l.concat(BANQUE[metier(b)].map(adr)); };
  const penibles = b => siennes(b).length >= 3 || !PENIBLE[metier(b)] ? null : PENIBLE[metier(b)].map(adr);
  const pret = b => Promise.all([...sources(b), ...(penibles(b) || []), ...(b.capture ? [b.capture] : [])].map(s => charger(s).then(() => { cache[s].fini = true; }))).then(() => document.fonts ? Promise.all(['800 80px Inter', '600 40px Inter'].map(f => document.fonts.load(f))).catch(() => {}) : 0);

  /* ---- textes ---- */
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s, de = x => (/^[aeiouyhàâéèêëîïôûœ]/i.test(x) ? 'd’' : 'de ') + x;
  const sansDet = s => s.replace(/^(un|une|des|le|la|les) /i, '');
  const cars = (b, parler = (_, t) => t) => [
    { nom: 'Le problème', g: 'fresque', s: [`${cap(b.pb)}, encore ?`, `Si tu fais partie des ${b.who}, tu connais ça par cœur.`, 'Tu repousses, et ça recommence.', 'Il y a plus simple.', cap(b.what), ['Tu vas sur le site', 'Tu regardes ce qui te va', 'Tu te lances'], 'Garde ce post pour plus tard'] },
    { nom: 'Avant / après', g: 'plein', s: [`Avant et après ${b.name}`, cap(b.pb), 'Et rien ne change.', 'Le déclic', cap(b.what), 'Tout est sur le site.', 'Envoie-le à quelqu’un à qui ça parle'] },
    /* trois vraies raisons lues sur son site, sinon trois questions */
    Array.isArray(b.args) && b.args.filter(Boolean).length >= 3 ? { nom: '3 raisons', g: 'nombre', s: [`3 raisons de choisir ${b.name}`, ...b.args.filter(Boolean).slice(0, 3).map(a => cap(String(a))), 'Une seule suffit pour essayer.', cap(b.what), 'Dis en commentaire laquelle te parle'] } :
    { nom: '3 questions', g: 'nombre', s: ['3 questions à te poser ce soir', `Combien de fois par mois tu te retrouves à ${b.pb} ?`, 'Qu’est-ce que tu ferais de ce temps en plus ?', 'Et si la solution existait déjà ?', 'Trois réponses ? Alors regarde ça.', cap(b.what), 'Réponds en commentaire'] },
    { nom: 'C’est pour toi si', g: 'carte', s: ['C’est pour toi si…', `tu fais partie des ${b.who}`, `tu en as marre ${de(b.pb)}`, `tu cherches ${b.what}`, 'Tu as coché les trois ?', 'Alors ça vaut le coup d’œil.', 'Enregistre pour ce soir'] },
    { nom: 'La méthode', g: 'chemin', s: [`Arrêter ${de(b.pb)}, en 3 étapes`, 'Note quand ça t’arrive', 'Repère ce qui bloque', 'Change une seule chose', `La nôtre : ${sansDet(b.what)}`, 'À toi de jouer', 'Garde la méthode sous la main'] }
  ].map(c => ({ nom: parler(b, c.nom), g: c.g, s: c.s.map(t => Array.isArray(t) ? t.map(u => parler(b, u)) : parler(b, t)) }));

  /* ---- dessin ---- */
  function dessiner(x, b, c, k) {
    const S = sources(b), P = penibles(b), T = c.s, dec = { fresque: 0, plein: 1, nombre: 2, carte: 3, chemin: 4 }[c.g];
    /* numéro 100 et plus : photo du moment pénible */
    const ph = i => { const Q = i >= 100 && P ? P : S; i %= 100; for (let j = 0; j < Q.length; j++) { const p = cache[Q[(i + dec + j) % Q.length]]; if (p && p.img) return p.img; } return null; };
    const clair = mel(b.c1, .93), doux = mel(b.c1, .84), X = i => i * L;
    const rect = (a, y, w, h, r, f) => { x.beginPath(); x.roundRect(a, y, w, h, r); if (f) { x.fillStyle = f; x.fill(); } };
    const vu = (a, w) => a + w > X(k) - 60 && a < X(k + 1) + 60;
    const photo = (i, a, y, w, h, r = 48, fy = .35) => { if (!vu(a, w)) return; x.save(); rect(a, y, w, h, r, doux); x.clip(); const p = ph(i); if (p) { const e = Math.max(w / p.naturalWidth, h / p.naturalHeight), pw = p.naturalWidth * e, hh = p.naturalHeight * e; x.drawImage(p, a + (w - pw) / 2, y + (h - hh) * fy, pw, hh); } x.restore(); };
    const fond = (i, f) => { x.fillStyle = f; x.fillRect(X(i), 0, L + 1, H); };
    const coupe = (t, f, w, g = 800) => { x.font = `${g} ${f}px ${POL}`; x.letterSpacing = (-f * (g > 700 ? .042 : .02)) + 'px'; const o = []; let l = ''; for (const m of String(t).replace(/ ([?!:;%€»])/g, '\u00a0$1').split(' ')) { const e = l ? l + ' ' + m : m; if (l && x.measureText(e).width > w) { o.push(l); l = m; } else l = e; } o.push(l); return o; };
    /* écrit un texte dans une boîte : il rétrécit jusqu'à tenir ; renvoie le bas du texte */
    const ecrire = (t, a, y, w, h, f, col, o = {}) => { const g = o.g || 800, il = o.il || 1.02; let l = coupe(t, f, w, g); while (f > 34 && (l.length * f * il > h || l.some(u => x.measureText(u).width > w))) { f -= 3; l = coupe(t, f, w, g); }
      const haut = o.bas ? y + h - l.length * f * il : o.mi ? y + (h - l.length * f * il) / 2 : y; x.fillStyle = col; x.textAlign = o.al || 'left'; const ax = o.al === 'center' ? a + w / 2 : a; l.forEach((u, i) => x.fillText(u, ax, haut + f * .84 + i * f * il)); x.textAlign = 'left'; x.letterSpacing = '0px'; return haut + l.length * f * il; };
    const fleche = (a, y, r, f, t) => { x.fillStyle = f; x.beginPath(); x.arc(a, y, r, 0, 7); x.fill(); x.strokeStyle = t; x.lineWidth = r * .15; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(a - r * .38, y); x.lineTo(a + r * .38, y); x.moveTo(a + r * .08, y - r * .32); x.lineTo(a + r * .4, y); x.lineTo(a + r * .08, y + r * .32); x.stroke(); };
    const coche = (a, y, r, f) => { x.fillStyle = f; x.beginPath(); x.arc(a, y, r, 0, 7); x.fill(); x.strokeStyle = sur(f); x.lineWidth = r * .24; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(a - r * .4, y + r * .02); x.lineTo(a - r * .1, y + r * .32); x.lineTo(a + r * .44, y - r * .3); x.stroke(); };
    const ombre = on => { x.shadowColor = on ? 'rgba(20,16,50,.22)' : 'transparent'; x.shadowBlur = on ? 70 : 0; x.shadowOffsetY = on ? 34 : 0; };
    const pied = (i, col, sans) => { x.fillStyle = col; x.font = `700 32px ${POL}`; x.fillText(b.name, X(i) + M, H - 74); x.textAlign = 'right'; x.globalAlpha = .6; if (!sans) x.fillText(`${i + 1}/${N}`, X(i) + L - M, H - 74); x.globalAlpha = 1; x.textAlign = 'left'; };
    /* le site du client dans un navigateur : sa vraie capture si on l'a, sinon son nom, sa couleur et une photo */
    const site = (a, y, w, h, i) => { if (!vu(a, w)) return; x.save(); ombre(1); rect(a, y, w, h, 34, '#fff'); x.restore(); x.save(); rect(a, y, w, h, 34, '#fff'); x.clip(); x.fillStyle = '#F2F2F6'; x.fillRect(a, y, w, 72); [0, 1, 2].forEach(j => { x.fillStyle = '#CFCFDA'; x.beginPath(); x.arc(a + 44 + j * 32, y + 36, 9, 0, 7); x.fill(); }); x.fillStyle = '#4B4B55'; x.font = `600 27px ${POL}`; x.textAlign = 'center'; x.fillText(b.url || '', a + w / 2, y + 46); x.textAlign = 'left';
      const cp = b.capture && cache[b.capture] && cache[b.capture].img, hy = y + 72, hh = h - 72;
      if (cp) { const e = w / cp.naturalWidth; x.drawImage(cp, 0, 0, cp.naturalWidth, Math.min(cp.naturalHeight, hh / e), a, hy, w, Math.min(hh, cp.naturalHeight * e)); }
      else { ecrire(b.name, a + 44, hy + 40, w * .5, 90, 50, ENCRE); rect(a + w - 234, hy + 40, 190, 62, 31, b.c1); x.fillStyle = sur(b.c1); x.font = `650 26px ${POL}`; x.textAlign = 'center'; x.fillText('Voir', a + w - 139, hy + 80); x.textAlign = 'left'; photo(i, a + 44, hy + 136, w - 88, hh - 136 + 40, 26); }
      x.restore(); };
    const fin = (i, f, im) => { const e = sur(f), bt = cr(b.c2, f) > 1.6 ? b.c2 : e === '#FFFFFF' ? '#FFFFFF' : b.c1; fond(i, f); photo(im, X(i) + M, 84, L - 2 * M, 560, 48); let y = ecrire(b.name, X(i) + M, 712, L - 2 * M, 150, 124, e); y = ecrire(T[6], X(i) + M, y + 16, L - 2 * M, 130, 48, e, { g: 550, il: 1.2 });
      x.font = `700 42px ${POL}`; const t = 'Lien en bio', w = x.measureText(t).width + 190; rect(X(i) + M, 1092, w, 112, 56, bt); x.fillStyle = sur(bt); x.fillText(t, X(i) + M + 52, 1163); fleche(X(i) + M + w - 62, 1148, 30, sur(bt), bt); x.fillStyle = e; x.font = `600 32px ${POL}`; x.fillText(b.url || '', X(i) + M, H - 62); };
    x.save(); x.beginPath(); x.rect(0, 0, L, H); x.clip(); x.translate(-X(k), 0); x.textBaseline = 'alphabetic';
    const W = L - 2 * M;

    if (c.g === 'fresque') {   /* photos à cheval sur deux images, fond teinté */
      for (let i = 0; i < N; i++) fond(i, i === 3 ? b.c1 : clair); const v = vif(clair, b);
      ecrire(T[0], M, 110, W, 520, 150, ENCRE); photo(100, M, 690, L + 330, 480); fleche(L - 140, 1085, 54, '#FFFFFF', ENCRE); pied(0, ENCRE);
      ecrire(T[1], X(1) + M, 110, W, 480, 104, ENCRE); pied(1, ENCRE);
      photo(101, X(1) + 560, 690, 960, 480); ecrire(T[2], X(2) + M, 110, W, 480, 124, v); pied(2, ENCRE);
      photo(3, X(2) + 590, 690, 1100, 480, 48); { const e = sur(b.c1); ecrire(T[3], X(3) + M, 110, W, 480, 168, e); pied(3, e); }
      ecrire(T[4], X(4) + M, 110, W, 330, 92, ENCRE); site(X(4) + M, 500, W, 700, 1); pied(4, ENCRE);
      { let y = 120; T[5].forEach((t, j) => { x.fillStyle = v; x.font = `800 150px ${POL}`; x.letterSpacing = '-8px'; x.fillText(j + 1, X(5) + M, y + 128); x.letterSpacing = '0px'; ecrire(t, X(5) + 250, y + 12, L - 250 - M, 150, 74, ENCRE, { mi: 1 }); y += 200; }); } photo(4, X(5) + M, 760, W, 420); pied(5, ENCRE);
      fin(6, b.c1, 1);
    }
    if (c.g === 'plein') {     /* photo bord à bord en haut, texte en grand dessous */
      const bloc = (i, im, f, t, et, g = 110) => { fond(i, f); photo(im, X(i), 0, L + 1, 790, 0); const e = sur(f); if (et) { x.font = `750 34px ${POL}`; const w = x.measureText(et).width + 64; rect(X(i) + M, 752, w, 76, 38, i < 4 ? '#FFFFFF' : b.c2); x.fillStyle = i < 4 ? ENCRE : sur(b.c2); x.fillText(et, X(i) + M + 32, 802); } ecrire(t, X(i) + M, 868, W, 330, g, e); pied(i, e); };
      fond(0, '#FFFFFF'); photo(100, 0, 0, L / 2 - 6, 830, 0); photo(1, L / 2 + 6, 0, L / 2 - 6, 830, 0); ecrire(T[0], M, 890, W - 120, 300, 118, ENCRE); fleche(L / 2, 415, 62, '#FFFFFF', ENCRE); pied(0, ENCRE);
      bloc(1, 102, '#ECECF1', T[1], 'Avant'); bloc(2, 103, '#ECECF1', T[2], 'Avant', 128);
      fond(3, b.c1); { const e = sur(b.c1); ecrire(T[3], X(3) + M, 110, W, 260, 200, e); photo(3, X(3) + M, 420, L - M + 420, 760, 48); pied(3, e); }
      fond(4, clair); photo(3, X(3) + M, 420, L - M + 420, 760, 48); ecrire(T[4], X(4) + M, 110, W, 280, 96, ENCRE); fleche(X(4) + 420, 800, 60, b.c1, sur(b.c1)); photo(5, X(4) + 500, 420, L - 500 - M, 760, 48); pied(4, ENCRE);
      fond(5, clair); ecrire(T[5], X(5) + M, 110, W, 260, 124, ENCRE); site(X(5) + M, 420, W, 770, 1); pied(5, ENCRE);
      fin(6, '#FFFFFF', 3);
    }
    if (c.g === 'nombre') {    /* chiffres géants, photo haute à droite qui déborde */
      const f = i => i % 2 ? '#FFFFFF' : clair, v = vif('#FFFFFF', b); for (let i = 0; i < N; i++) fond(i, i === 0 ? b.c1 : f(i));
      { const e = sur(b.c1), z = cr(b.c2, b.c1) > 2 ? b.c2 : e; x.fillStyle = z; x.font = `800 900px ${POL}`; x.letterSpacing = '-50px'; x.fillText('3', 50, 790); x.letterSpacing = '0px'; photo(100, 640, 110, 440 + 250, 720, 60); ecrire(T[0].replace(/^3 /, ''), M, 880, W, 300, 120, e); pied(0, e); }
      [1, 2, 3].forEach(i => { x.fillStyle = v; x.font = `800 360px ${POL}`; x.letterSpacing = '-20px'; x.fillText(i, X(i) + (i === 1 ? 330 : 70), 380); x.letterSpacing = '0px'; photo(i === 1 ? 101 : i + 1, X(i) + 610, 110, 390, 480, 60); ecrire(T[i], X(i) + M, i === 1 ? 870 : 690, W, i === 1 ? 320 : 480, 112, ENCRE); pied(i, ENCRE); });
      photo(5, X(4) + M, 110, W, 690, 60); ecrire(T[4], X(4) + M, 870, W, 320, 112, ENCRE); pied(4, ENCRE);
      ecrire(T[5], X(5) + M, 110, W, 300, 92, ENCRE); site(X(5) + M, 460, W, 730, 1); pied(5, ENCRE);
      fin(6, b.c1, 2);
    }
    if (c.g === 'carte') {     /* photo plein cadre, une carte blanche posée dessus */
      const v = vif('#FFFFFF', b);
      fond(0, clair); photo(0, M, 84, W, 720, 60); ecrire(T[0], M, 870, W, 320, 160, ENCRE); fleche(L - 150, 1120, 62, b.c1, sur(b.c1)); pied(0, ENCRE, 1);
      [1, 2, 3].forEach(i => { fond(i, clair); photo(i === 2 ? 102 : i + 1, X(i), 0, L + 1, H, 0); x.save(); ombre(1); rect(X(i) + 54, 740, L - 108, 556, 56, '#FFFFFF'); x.restore(); for (let j = 1; j < 4; j++) { if (j <= i) coche(X(i) + 138 + (j - 1) * 116, 850, 46, v); else { x.strokeStyle = '#D5D5DF'; x.lineWidth = 6; x.beginPath(); x.arc(X(i) + 138 + (j - 1) * 116, 850, 43, 0, 7); x.stroke(); } } ecrire(cap(T[i]), X(i) + 92, 936, L - 184, 290, 88, ENCRE); });
      { const e = sur(b.c1); fond(4, b.c1); [0, 1, 2].forEach(j => coche(X(4) + 190 + j * 250, 290, 100, cr(b.c2, b.c1) > 1.6 ? b.c2 : '#FFFFFF')); ecrire(T[4], X(4) + M, 470, W, 640, 176, e); pied(4, e); }
      fond(5, clair); ecrire(T[5], X(5) + M, 110, W, 260, 112, ENCRE); site(X(5) + M, 420, W, 770, 1); pied(5, ENCRE);
      fin(6, '#FFFFFF', 5);
    }
    if (c.g === 'chemin') {    /* un trait continu relie les étapes, photos en arche */
      for (let i = 0; i < N; i++) fond(i, '#FFFFFF'); const v = vif('#FFFFFF', b), yc = a => 640 + 46 * Math.sin(a / L * Math.PI);
      x.strokeStyle = doux; x.lineWidth = 120; x.lineCap = 'butt'; x.beginPath(); for (let a = Math.max(420, X(k) - 40); a <= Math.min(X(6), X(k + 1) + 40); a += 12) x.lineTo(a, yc(a)); x.stroke();
      const arche = (im, a, y, w, h) => photo(im, a, y, w, h, [w / 2, w / 2, 44, 44]);
      arche(100, 480, 560, 516, 620); ecrire(T[0], M, 110, W, 400, 128, ENCRE); pied(0, ENCRE);
      [1, 2, 3].forEach(i => { arche(i === 1 ? 101 : i + 1, X(i) + (i % 2 ? 84 : 540), 300, 456, 880); const a = X(i) + (i % 2 ? 590 : 84), w = 410; x.fillStyle = b.c1; x.beginPath(); x.arc(a + 90, yc(a + 90) - 20, 90, 0, 7); x.fill(); x.fillStyle = sur(b.c1); x.font = `800 104px ${POL}`; x.textAlign = 'center'; x.fillText(i, a + 90, yc(a + 90) + 17); x.textAlign = 'left'; ecrire(T[i], a, 810, w, 370, 84, ENCRE); ecrire('Étape ' + i, X(i) + M, 130, W, 120, 84, v); pied(i, ENCRE); });
      ecrire(T[4], X(4) + M, 110, W, 320, 92, ENCRE); site(X(4) + M, 480, W, 710, 1); pied(4, ENCRE);
      arche(5, X(5) + 282, 360, 516, 820); ecrire(T[5], X(5) + M, 110, W, 220, 150, ENCRE, { al: 'center' }); pied(5, ENCRE);
      fin(6, clair, 3);
    }
    x.restore();
  }
  window.MVC = { L, H, N, cars, dessiner, pret, metier, BANQUE };
})();
