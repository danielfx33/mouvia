{
/* Mouvia, maquette fonctionnelle (13/12/2026). Tout tourne dans le navigateur : comptes, analyse, hooks,
   plan et rendu des vidéos sont simulés en local. Voir LISEZ-MOI.md pour ce qui devient serveur en ligne. */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY = 'mouvia.v1', QUOTA = 30, DEMO = 'demo@mouviaa.com';
let db;
try { db = JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { db = null; }
if (!db || !db.accounts) db = { accounts: {}, session: null, data: {} };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} };
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 2600); };
/* visites et problèmes : simple file d'attente, envoyée par mesure.js (anonyme, sans cookie) */
const noter = (type, nom, detail) => { (window.MV_FILE = window.MV_FILE || []).push([type, nom, detail || '']); dispatchEvent(new Event('mv-suivi')); };
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const today = () => { const d = new Date(); return d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }); };
const monthKey = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1); };

/* ---------- vitrine ---------- */
/* vraies vidéos d'exemple : téléphone du haut qui enchaîne les métiers + galerie */
(() => {
  const v = $('#heroVid'), chips = $$('#heroChips button'), ids = chips.map(b => b.dataset.id);
  let k = 0;
  const show = (i, play = true) => { k = (i + ids.length) % ids.length; chips.forEach((b, j) => b.classList.toggle('on', j === k)); v.poster = `videos/${ids[k]}.jpg`; v.src = `videos/${ids[k]}.mp4`; if (play) v.play().catch(() => {}); };
  v.muted = true;
  v.addEventListener('ended', () => show(k + 1));
  chips.forEach((b, j) => b.addEventListener('click', () => show(j)));
  v.play().catch(() => {});
  const cards = $$('#gal .vc video');
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { const el = e.target; if (e.isIntersecting) { if (!el.src) el.src = el.dataset.src; el.play().catch(() => {}); } else el.pause(); }), { threshold: .55 }) : null;
  cards.forEach(el => { if (io) io.observe(el); el.muted = true; el.closest('.vf').addEventListener('click', () => { if (!el.src) el.src = el.dataset.src; el.paused ? el.play().catch(() => {}) : el.pause(); }); });
})();

const IC = { video: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z"/>', voice: '<path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 10.5v3"/>', bolt: '<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>', cal: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17M9 15l2 2 4-4"/>', text: '<path d="M5 7h14M5 12h14M5 17h8"/>', grid: '<rect x="7" y="4" width="10" height="16" rx="2"/><path d="M3.5 7v10M20.5 7v10"/>' };
const FEATS = [['video', 'Ton vrai site, animé', 'Tes écrans, ton logo, tes couleurs. Format vertical pour TikTok, Reels et Shorts.'], ['voice', 'Une voix qui parle pour toi', 'Une voix française naturelle, mots affichés pile quand ils sont dits. Tu n’as pas à te filmer.'], ['bolt', 'Des hooks pour ta cible', 'Les 3 premières secondes décident de tout. Mouvia les écrit à partir de ce que ta cible cherche.'], ['cal', 'Ton plan d’acquisition', '4 semaines : la vidéo du jour, l’heure à tester et l’action à faire.'], ['text', 'Légende et hashtags prêts', 'Chaque vidéo arrive avec sa légende. Tu copies, tu postes.'], ['grid', 'Des carrousels en plus', 'Des posts en images à tes couleurs, pour publier aussi en photos.']];
$('#feats').innerHTML = FEATS.map(([i, t, d]) => `<div class="card feat"><div class="ic"><svg viewBox="0 0 24 24">${IC[i]}</svg></div><h3>${t}</h3><p class="soft">${d}</p></div>`).join('');
const TICKS = ['30 vidéos motion par mois', 'Voix française et sous-titres', '6 styles de vidéo', 'L’IA écrit pour ta cible', 'Plan d’acquisition sur 4 semaines', 'Carrousels à tes couleurs', 'Aucun filigrane', 'Sans engagement'];
$('#ticks').innerHTML = TICKS.map(t => `<li>${t}</li>`).join('');
const FAQ = [['Combien de vidéos par mois ?', '30 vidéos motion par mois, chacune différente : script, animation, voix française et sous-titres. Le compteur repart à zéro chaque mois.'], ['Je dois savoir monter ?', 'Non. Tu colles ton lien, la vidéo arrive finie, avec la voix et les sous-titres.'], ['Je dois me filmer ?', 'Non. C’est ton site qui est à l’écran. Une voix off parle pour toi.'], ['Mon site doit être fait où ?', 'Où tu veux : Base44, Shopify, Wix, WordPress ou un site codé. Il suffit qu’il soit en ligne avec un lien public.'], ['J’ai payé sur TrendSaaS, je dois repayer ?', 'Non. Ton accès est compris : connecte-toi avec les identifiants reçus par e-mail après ton paiement.'], ['Combien de temps pour une vidéo ?', 'Quelques minutes. Tu peux en lancer plusieurs à la suite.'], ['Je peux changer le texte ou la voix ?', 'Oui. Tu modifies le texte ou la voix, et la vidéo se refait. Ça compte 1 crédit.'], ['Les vidéos sont à moi ?', 'Oui. Tu les télécharges et tu les postes où tu veux.'], ['Est-ce que je vais trouver des clients ?', 'On ne peut pas le garantir. Le plan te dit quoi faire chaque jour : plus tu le suis, plus tu as de chances.'], ['Je peux être remboursé ?', 'Non, dès que ta première vidéo est générée : avant de payer, tu demandes l’accès immédiat et tu renonces à ton droit de rétractation en cochant une case. Tu peux arrêter ton abonnement quand tu veux, il s’arrête à la fin du mois payé.']];
$('#faq').innerHTML = FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
/* motion sous le bouton : lecture muette auto, bouton pour activer le son (18/12) */
(() => {
  const v = $('#motion'), b = $('#sonBtn'); if (!v || !b) return;
  v.muted = true; v.play().catch(() => {});
  const hide = () => { b.hidden = !v.muted; };
  b.addEventListener('click', () => { v.muted = false; v.currentTime = 0; v.play().catch(() => {}); hide(); });
  v.addEventListener('volumechange', hide);
})();
addEventListener('scroll', () => { $('#top').classList.toggle('sc', scrollY > 10); const f = $('#heroForm').getBoundingClientRect(), fin = $('.final').getBoundingClientRect(); $('#mcta').classList.toggle('on', $('#v-accueil').classList.contains('on') && f.bottom < 0 && fin.top > innerHeight); }, { passive: true });
$('#heroForm').addEventListener('submit', e => { e.preventDefault(); try { localStorage.setItem('mouvia.site', $('#heroUrl').value.trim()); } catch (er) {} location.hash = 'offre'; });
$$('#pays button').forEach(b => b.addEventListener('click', () => { $$('#pays button').forEach(x => x.classList.remove('on')); b.classList.add('on'); }));

/* ---------- marque, hooks, plan ---------- */
const PAL = [['#1F3A5F', '#F2A33A'], ['#0F6B4F', '#F2C14E'], ['#24324A', '#7FB2FF'], ['#8A2F2F', '#F4D8B0'], ['#1D1D1F', '#5E5CE6'], ['#0E5A6B', '#FFB4A2']];
const cleanUrl = u => { u = (u || '').trim(); if (!u) return ''; if (!/^https?:\/\//i.test(u)) u = 'https://' + u; try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
const nameFrom = h => { const p = (h || 'mon-site').split('.')[0]; return p.split(/[-_]/).filter(Boolean).map(cap).join(' '); };
const newBrand = (url) => { const host = cleanUrl(url) || 'mon-site.base44.app'; const h = [...host].reduce((a, c) => a + c.charCodeAt(0), 0); const [c1, c2] = PAL[h % PAL.length]; return { url: host, name: nameFrom(host), what: '', who: '', pb: '', c1, c2, tone: 'tu', ban: '' }; };
const DEMO_BRAND = { url: 'devis-express.base44.app', name: 'Devis Express', what: 'un outil pour faire un devis propre en 3 clics', who: 'artisans du bâtiment', pb: 'perdre tes soirées sur tes devis', c1: '#1F3A5F', c2: '#F2A33A', tone: 'tu', ban: '' };

/* « de » devient « d’ » devant une voyelle : « marre d’attendre » */
const de = x => (/^[aeiouyhàâéèêëîïôûœ]/i.test(x) ? 'd’' : 'de ') + x;
const HOOKS = [
  [['Question', b => `Tu en as marre ${de(b.pb)} ?`], ['Appel', b => `${cap(b.who)}, regardez ça.`], ['Contre-pied', b => `Arrête ${de(b.pb)}. Fais plutôt ça.`], ['Démo', b => `Regarde comment marche ${b.name}.`], ['Promesse', b => `Ne plus ${b.pb}, c’est possible.`], ['Pari', b => `Je te parie que tu vas ${b.pb} encore ce soir.`]],
  [['Douleur', b => `${cap(b.pb)} ? Il y a plus simple.`], ['Miroir', b => `Tu passes encore ton temps à ${b.pb} ?`], ['Conseil', b => `${cap(b.who)}, gardez cette vidéo de côté.`], ['Liste', b => `3 raisons d’essayer ${b.name} ce soir.`], ['Offre', b => `${cap(b.what)}. Oui, ça existe.`], ['Partage', b => `Envoie ça à quelqu’un qui doit encore ${b.pb}.`]],
  [['Et si', b => `Et si tu arrêtais ${de(b.pb)} ?`], ['Avant / après', b => `Avant ${b.name}, et après.`], ['Défi', b => `Une semaine sans ${b.pb}. Tu tiens ?`], ['Recherche', b => `Tu cherches ${b.what} ?`], ['Vérité', b => `Le pire, pour les ${b.who} : ${b.pb}.`], ['Urgence', b => `Avant ${de(b.pb)} encore une fois, regarde ça.`]]
];
const STYLES = [['demo', 'Démo produit', 'Ton site, écran par écran.'], ['pb', 'Problème → solution', 'Une accroche, puis ton site.'], ['aa', 'Avant / après', 'Sans ton outil, puis avec.'], ['r3', '3 raisons', '3 arguments, un par écran.'], ['qr', 'Question / réponse', 'Tu réponds à un doute.'], ['new', 'Nouveauté', 'Tu annonces une fonction.']];
const VOICES = [['Lucas', 'homme, posé'], ['Léa', 'femme, douce'], ['Hugo', 'homme, dynamique'], ['Inès', 'femme, claire']];
const DURS = [15, 20, 30];
const MIDS = {
  demo: b => `Tu ouvres ${b.name}, tu remplis deux infos, et c’est prêt.`,
  pb: b => `Le problème, c’est que tout le monde le fait à la main. ${b.name}, c’est ${b.what}.`,
  aa: b => `Avant : des heures perdues. Après : ${b.what}.`,
  r3: b => `Un : c’est simple. Deux : c’est rapide. Trois : c’est fait pour les ${b.who}.`,
  qr: b => `Est-ce que c’est compliqué ? Non. ${b.name}, c’est ${b.what}.`,
  new: b => `Nouveau sur ${b.name} : ${b.what}.`
};
/* « Vouvoiement » dans Ma marque : les phrases écrites par Mouvia passent au vous (jamais celles du client) */
const VOUS = [['Tu en as marre', 'Vous en avez marre'], ['tu en as marre', 'vous en avez marre'], ['Je te parie que tu vas', 'Je vous parie que vous allez'], ['Tu passes encore ton', 'Vous passez encore votre'], ['Et si tu arrêtais', 'Et si vous arrêtiez'], ['Arrête', 'Arrêtez'], ['Fais plutôt', 'Faites plutôt'], ['Regarde', 'Regardez'], ['regarde', 'regardez'], ['Envoie', 'Envoyez'], ['Tu tiens', 'Vous tenez'], ['Tu cherches', 'Vous cherchez'], ['Tu ouvres', 'Vous ouvrez'], ['tu remplis', 'vous remplissez'], ['tu fais partie', 'vous faites partie'], ['tu cherches', 'vous cherchez'], ['Tu te retrouves', 'Vous vous retrouvez'], ['tu te retrouves', 'vous vous retrouvez'], ['ferais-tu', 'feriez-vous'], ['à te poser', 'à vous poser'], ['pour toi', 'pour vous'], ['ça te parle', 'ça vous parle'], ['Essaie', 'Essayez']];
const parler = (b, t) => b.tone === 'vous' ? VOUS.reduce((s, [a, z]) => s.replace(new RegExp(a + '(?![a-zà-ÿ])', 'g'), z), t) : t;
const makeScript = (b, hook, st, dur) => { let s = `${hook} ${parler(b, MIDS[st](b))}`; if (dur >= 25) s += ` Fait pour les ${b.who}.`; if (dur >= 40) s += ` Plus besoin de ${b.pb}.`; s += ' Le lien est en bio.'; if (b.ban) b.ban.split(',').map(w => w.trim()).filter(Boolean).forEach(w => { s = s.replace(new RegExp(w, 'gi'), '…'); }); return s.slice(0, 600); };
const tags = b => ['#' + (b.who.split(' ')[0] || 'business').normalize('NFD').replace(/[^\w]/g, ''), '#' + b.name.replace(/\s/g, '').toLowerCase(), '#astuce', '#entrepreneur'].join(' ');
const makeCaption = (b, hook) => `${hook} ${cap(b.what)}. Lien en bio. ${tags(b)}`;

const WEEKS = ['Te faire connaître', 'Montrer ton produit', 'Donner confiance', 'Convertir'];
const ACTIONS = ['mets le lien de ton site en bio.', 'réponds à tous tes commentaires dans l’heure.', 'commente 10 vidéos de ta niche.', 'épingle ta meilleure vidéo en haut de ton profil.', 'écris à 5 personnes qui ont commenté.', 'refais ta vidéo la plus vue avec un autre hook.', 'note tes vues, tes clics et tes inscrits.'];
const HOURS = ['18 h', '19 h', '12 h 30', '18 h', '20 h', '11 h', '19 h'];
const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const WEEK_STYLE = [['pb', 'aa', 'pb', 'qr', 'pb', 'r3', 'aa'], ['demo', 'demo', 'aa', 'new', 'demo', 'r3', 'demo'], ['qr', 'qr', 'r3', 'qr', 'aa', 'qr', 'pb'], ['demo', 'new', 'r3', 'aa', 'pb', 'demo', 'qr']];
const planHook = (b, w, d) => { const set = HOOKS[(w + d) % 3]; return parler(b, set[(d + w * 2) % 6][1](b)); };

/* ---------- rendu canvas des vidéos ---------- */
const W = 540, H = 960;
const words = (script, D) => { const ws = script.split(/\s+/).filter(Boolean); const tot = ws.reduce((a, w) => a + w.length + 3, 0); let t = 0.25; const span = D - 2.8; return ws.map(w => { const d = (w.length + 3) / tot * span; const o = { w, t }; t += d; return o; }); };
const ease = x => 1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 3);
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const wrap = (c, text, x, y, maxW, lh) => { const ws = text.split(' '); let line = '', lines = []; ws.forEach(w => { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }); lines.push(line); lines.forEach((l, i) => c.fillText(l, x, y + i * lh)); return lines.length; };
const isDark = hex => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 140; };
function draw(c, v, t) {
  const b = v.brand, D = v.dur, st = v.style;
  const lightBg = ['demo', 'qr'].includes(st);
  const bg = lightBg ? '#F5F5F7' : st === 'new' || st === 'r3' ? b.c1 : '#111114';
  const fg = lightBg ? '#1D1D1F' : '#FFFFFF';
  c.textBaseline = 'top'; c.fillStyle = bg; c.fillRect(0, 0, W, H);
  // halo discret
  { const hx = W * .5 + Math.sin(t * .6) * 60, g = c.createRadialGradient(hx, H * .45, 0, hx, H * .45, 340); g.addColorStop(0, b.c2 + '55'); g.addColorStop(1, b.c2 + '00'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  // barre de progression
  c.fillStyle = lightBg ? '#0000001a' : '#ffffff33'; rr(c, 28, 24, W - 56, 5, 3); c.fill();
  c.fillStyle = fg; rr(c, 28, 24, (W - 56) * Math.min(t / D, 1), 5, 3); c.fill();
  const endT = D - 2.4;
  if (t < endT) {
    // hook en haut
    const hk = Math.min(t / .5, 1);
    c.save(); c.globalAlpha = ease(hk); c.translate(0, (1 - ease(hk)) * 30);
    c.fillStyle = fg; c.font = '700 40px Inter, system-ui, sans-serif'; c.textBaseline = 'top';
    wrap(c, v.hook, 36, 62, W - 72, 46);
    c.restore();
    // le site
    const s0 = 1.6, k = ease((t - s0) / .7);
    if (t > s0) {
      const zoom = 1 + Math.max(0, t - s0) * .012, cx = W / 2, cy = 520;
      c.save(); c.globalAlpha = k; c.translate(cx, cy + (1 - k) * 120); c.scale(zoom, zoom); c.rotate((1 - k) * -.05); c.translate(-cx, -cy);
      const x = 46, y = 300, w = W - 92, h = 450;
      c.shadowColor = '#00000040'; c.shadowBlur = 40; c.shadowOffsetY = 18;
      c.fillStyle = '#FFFFFF'; rr(c, x, y, w, h, 22); c.fill(); c.shadowColor = 'transparent';
      c.fillStyle = '#F2F2F5'; rr(c, x, y, w, 40, [22, 22, 0, 0]); c.fill();
      ['#FF5F57', '#FEBC2E', '#28C840'].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(x + 22 + i * 16, y + 20, 5, 0, 7); c.fill(); });
      c.fillStyle = '#6E6E73'; c.font = '500 14px Inter, system-ui'; c.fillText(b.url, x + 82, y + 13);
      c.fillStyle = b.c1; rr(c, x + 20, y + 58, 24, 24, 6); c.fill();
      c.fillStyle = '#1D1D1F'; c.font = '700 18px Inter, system-ui'; c.fillText(b.name, x + 54, y + 60);
      c.fillStyle = b.c1; rr(c, x + 20, y + 100, w - 40, 170, 16); c.fill();
      c.fillStyle = isDark(b.c1) ? '#fff' : '#1D1D1F'; c.font = '700 24px Inter, system-ui'; wrap(c, cap(b.what || b.name), x + 40, y + 122, w - 80, 30);
      const bx = x + 40, by = y + 216; c.fillStyle = b.c2; rr(c, bx, by, 150, 38, 10); c.fill();
      c.fillStyle = isDark(b.c2) ? '#fff' : '#1D1D1F'; c.font = '700 15px Inter, system-ui'; c.fillText('Essayer', bx + 44, by + 10);
      [0, 1, 2].forEach(i => { c.fillStyle = '#F2F2F5'; rr(c, x + 20 + i * ((w - 40) / 3), y + 290, (w - 40) / 3 - 10, 130, 12); c.fill(); c.fillStyle = b.c2; rr(c, x + 34 + i * ((w - 40) / 3), y + 306, 34, 34, 9); c.fill(); c.fillStyle = '#D2D2D7'; rr(c, x + 34 + i * ((w - 40) / 3), y + 356, (w - 40) / 3 - 40, 9, 4); c.fill(); });
      // curseur qui clique
      const ct = (t - s0 - 1.2) / 1.4;
      if (ct > 0) { const p = ease(ct); const mx = x + w - 40 + (bx + 90 - (x + w - 40)) * p, my = y + h - 30 + (by + 22 - (y + h - 30)) * p;
        if (ct > 1 && ct < 1.6) { c.strokeStyle = b.c2; c.lineWidth = 3; c.globalAlpha = 1 - (ct - 1) / .6; c.beginPath(); c.arc(mx, my, 10 + (ct - 1) * 60, 0, 7); c.stroke(); c.globalAlpha = k; }
        c.fillStyle = '#1D1D1F'; c.beginPath(); c.moveTo(mx, my); c.lineTo(mx, my + 26); c.lineTo(mx + 7, my + 19); c.lineTo(mx + 18, my + 19); c.closePath(); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); }
      c.restore();
      // surcouches par style
      c.font = '700 22px Inter, system-ui';
      if (st === 'aa') { const after = t > s0 + (endT - s0) / 2; const lab = after ? 'APRÈS' : 'AVANT'; c.fillStyle = after ? b.c2 : '#FF453A'; rr(c, 36, 250, 120, 40, 10); c.fill(); c.fillStyle = after && !isDark(b.c2) ? '#1D1D1F' : '#fff'; c.fillText(lab, 52, 258); }
      if (st === 'r3') { const n = Math.min(3, 1 + Math.floor((t - s0) / ((endT - s0) / 3))); c.fillStyle = b.c2; c.beginPath(); c.arc(W - 70, 270, 34, 0, 7); c.fill(); c.fillStyle = isDark(b.c2) ? '#fff' : '#1D1D1F'; c.font = '700 34px Inter'; c.fillText(n, W - 81, 252); }
      if (st === 'new') { c.fillStyle = b.c2; rr(c, 36, 250, 150, 40, 20); c.fill(); c.fillStyle = isDark(b.c2) ? '#fff' : '#1D1D1F'; c.fillText('NOUVEAU', 54, 258); }
      if (st === 'qr') { c.fillStyle = '#fff'; c.shadowColor = '#00000030'; c.shadowBlur = 20; rr(c, W - 250, 240, 210, 50, 16); c.fill(); c.shadowColor = 'transparent'; c.fillStyle = '#1D1D1F'; c.font = '600 17px Inter'; c.fillText('C’est compliqué ?', W - 232, 255); }
    }
  } else {
    // carte de fin
    const k = ease((t - endT) / .5);
    c.save(); c.globalAlpha = k; c.translate(0, (1 - k) * 40);
    c.fillStyle = b.c1; rr(c, W / 2 - 46, 330, 92, 92, 24); c.fill();
    c.fillStyle = fg; c.font = '700 50px Inter, system-ui'; c.textAlign = 'center'; c.fillText(b.name, W / 2, 440);
    c.font = '500 22px Inter, system-ui'; c.globalAlpha = k * .75; c.fillText(b.url, W / 2, 512);
    c.globalAlpha = k; c.fillStyle = b.c2; rr(c, W / 2 - 120, 600, 240, 64, 18); c.fill();
    c.fillStyle = isDark(b.c2) ? '#fff' : '#1D1D1F'; c.font = '700 24px Inter'; c.fillText('Lien en bio', W / 2, 619);
    c.textAlign = 'left'; c.restore();
  }
  // sous-titres mot par mot
  const ws = v._w || (v._w = words(v.script, D));
  let i = ws.findIndex((w, j) => t >= w.t && (j === ws.length - 1 || t < ws[j + 1].t));
  if (i >= 0 && t < endT) {
    const g0 = Math.floor(i / 3) * 3, grp = ws.slice(g0, g0 + 3);
    c.font = '800 34px Inter, system-ui'; c.textBaseline = 'top';
    const widths = grp.map(g => c.measureText(g.w).width), total = widths.reduce((a, x) => a + x, 0) + (grp.length - 1) * 12;
    let x = (W - total) / 2; const y = 820;
    grp.forEach((g, j) => { const on = g0 + j === i; const pop = on ? 1 + .12 * (1 - ease((t - g.t) / .15)) : 1;
      if (on) { c.fillStyle = b.c2; rr(c, x - 8, y - 6, widths[j] + 16, 48, 10); c.fill(); }
      c.save(); c.translate(x + widths[j] / 2, y + 18); c.scale(pop, pop); c.fillStyle = on ? (isDark(b.c2) ? '#fff' : '#1D1D1F') : '#fff';
      if (!on) { c.lineWidth = 6; c.strokeStyle = '#000'; c.strokeText(g.w, -widths[j] / 2, -18); }
      c.fillText(g.w, -widths[j] / 2, -18); c.restore(); x += widths[j] + 12; });
  }
  c.textBaseline = 'alphabetic';
}
class Player { constructor(cv) { this.c = cv.getContext('2d'); this.v = null; this.t = 0; this.on = false; }
  load(v) { this.stop(); this.v = v; this.t = Math.min(4.2, v.dur - 3); draw(this.c, v, this.t); }
  play() { if (!this.v) return; this.on = true; let last = performance.now(); if (this.t >= this.v.dur) this.t = 0;
    const f = now => { if (!this.on) return; this.t += (now - last) / 1000; last = now; if (this.t >= this.v.dur) { this.t = this.v.dur; draw(this.c, this.v, this.t - .01); this.on = false; return; } draw(this.c, this.v, this.t); requestAnimationFrame(f); }; requestAnimationFrame(f); }
  stop() { this.on = false; } toggle() { this.on ? this.stop() : this.play(); } }
const main = new Player($('#cv'));
/* ---------- export vidéo réel (enregistrement du rendu, 1080 × 1920) ---------- */
let exporting = false;
async function exportVideo(v) {
  if (exporting) return toast('Une vidéo est déjà en cours de préparation.');
  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) { noter('probleme', 'video', 'Navigateur trop ancien pour créer la vidéo.'); return toast('Ton navigateur ne peut pas créer le fichier. Essaie avec Chrome ou Safari à jour.'); }
  const types = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  const type = types.find(t => MediaRecorder.isTypeSupported(t)) || '';
  const cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2;
  cv.style.cssText = 'position:fixed;left:-9999px;top:0;width:54px;height:96px'; document.body.appendChild(cv);
  const c = cv.getContext('2d'); c.scale(2, 2);
  exporting = true; toast(`Préparation de ta vidéo (${v.dur} s)… garde cette page ouverte.`);
  try {
    draw(c, v, 0);
    const stream = cv.captureStream(30);
    const rec = new MediaRecorder(stream, type ? { mimeType: type, videoBitsPerSecond: 8e6 } : { videoBitsPerSecond: 8e6 });
    const chunks = []; rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    const done = new Promise(ok => { rec.onstop = ok; });
    rec.start(250);
    const t0 = performance.now();
    await new Promise(ok => { const f = () => { const t = (performance.now() - t0) / 1000; if (t >= v.dur) { draw(c, v, v.dur - .01); return ok(); } draw(c, v, t); requestAnimationFrame(f); }; requestAnimationFrame(f); });
    await new Promise(z => setTimeout(z, 300)); rec.stop(); await done;
    const mime = (rec.mimeType || type || 'video/webm').split(';')[0], ext = mime.includes('mp4') ? 'mp4' : 'webm';
    const blob = new Blob(chunks, { type: mime }); if (!blob.size) throw new Error('vide');
    const name = `mouvia-${(v.brand && v.brand.name || 'video').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${v.id}.${ext}`;
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 60000);
    toast('Ta vidéo est téléchargée.'); noter('etape', 'video_faite');
  } catch (e) { toast('Le fichier n’a pas pu être créé. Réessaie.'); noter('probleme', 'video', 'Le fichier de la vidéo n’a pas pu être créé.'); }
  finally { exporting = false; cv.remove(); }
}

$('#cvPlay').addEventListener('click', () => main.toggle());

/* ---------- session et routage ---------- */
const CFG = window.MOUVIA_CONFIG || {};
const me = () => db.session && db.data[db.session];
const ensureData = (email, brand, origin) => { if (!db.data[email]) db.data[email] = { brand, origin, videos: [], done: {}, kpi: {}, used: {}, carSeed: 0 }; };
const usedNow = d => d.used[monthKey()] || 0;
if (!db.accounts[DEMO]) { db.accounts[DEMO] = { pass: 'demo', origin: 'trendsaas' }; }
ensureData(DEMO, { ...DEMO_BRAND }, 'trendsaas');
save();
const login = email => { db.session = email; save(); location.hash = me().admin ? 'espace-admin' : 'espace-creer'; };
/* statut admin donné par le serveur ; ses propres visites ne sont pas comptées */
const poserAdmin = (d, oui) => { const avant = !!d.admin; d.admin = !!oui; if (oui) try { localStorage.setItem('mouvia.mesure.exclu', '1'); } catch (e) {} return avant !== d.admin; };

const SHORT = { creer: 'Créer', plan: 'Plan', videos: 'Vidéos', carrousels: 'Posts', marque: 'Marque', compte: 'Compte', admin: 'Admin' };
const PANES = [['creer', 'Créer une vidéo', IC.video], ['plan', 'Mon plan', IC.cal], ['videos', 'Mes vidéos', '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>'], ['carrousels', 'Mes carrousels', IC.grid], ['marque', 'Ma marque', '<circle cx="12" cy="12" r="8.5"/><circle cx="9" cy="10" r="1.3"/><circle cx="14.5" cy="9" r="1.3"/><circle cx="15.5" cy="14" r="1.3"/>'], ['compte', 'Mon compte', '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.4-3.6 4.2-5.4 7.5-5.4s6.1 1.8 7.5 5.4"/>']];
/* retour de Google : la session arrive dans l'adresse, puis Supabase vide l'adresse. Pendant ce temps on montre « Connexion en cours », jamais l'accueil. */
let retourGoogle = !!(CFG.ouvert && CFG.supabaseUrl) && /access_token=|code=|error=/.test(location.hash + location.search);
/* l'onglet Admin n'existe que pour le compte admin ; les chiffres, eux, sont protégés par le serveur */
const ADMIN = ['admin', 'Admin', '<path d="M4 20V11M10 20V4M16 20v-7M21 20H3"/>'];
const panes = () => me() && me().admin ? [ADMIN, ...PANES] : PANES;
function route() {
  const h = (location.hash || '#accueil').slice(1);
  if (h === 'paiement') { loadSb().then(async c => { const u = c && (await c.auth.getUser()).data.user; toCheckout(u ? u.email : ''); }); location.hash = 'offre'; return; }
  let view = 'accueil', pane = null;
  if (retourGoogle && (h === 'accueil' || /^(access_token|error)/.test(h))) view = 'retour';
  else if (h === 'connexion' || h === 'offre' || h === 'bienvenue') view = h;
  else if (h.startsWith('espace')) { if (!me()) { location.hash = 'connexion'; return; } view = 'espace'; pane = h.split('-')[1] || 'creer'; if (!panes().some(p => p[0] === pane)) pane = 'creer'; }
  $$('.view').forEach(v => v.classList.toggle('on', v.id === 'v-' + view));
  main.stop();
  if (view === 'accueil') { const el = h !== 'accueil' && document.getElementById(h); if (el) el.scrollIntoView(); else scrollTo(0, 0); }
  else scrollTo(0, 0);
  if (view === 'espace') { openPane(pane); verifierAcces(); }
  if (view === 'bienvenue') bienvenue();
  if (view !== 'accueil') { const vid = $('#motion'); if (vid && !vid.paused) vid.pause(); }
}
addEventListener('hashchange', route);

/* ---------- connexion / paiement ---------- */
const ZONES = { loginErr: 'connexion', payErr: 'inscription', bvErr: 'paiement' };
const showErr = (el, m) => { el.textContent = m; el.classList.toggle('on', !!m); if (m && ZONES[el.id] && !/^(Entre|Choisis|8 caractères)/.test(m)) noter('probleme', ZONES[el.id], m); };
$('#loginForm').addEventListener('submit', e => { e.preventDefault();
  const m = $('#lgMail').value.trim().toLowerCase(), p = $('#lgPass').value; const a = db.accounts[m];
  if (!m || !p) return showErr($('#loginErr'), 'Entre ton e-mail et ton mot de passe.');
  loadSb().then(async c => { if (!c) return soon($('#loginErr')); const { error } = await c.auth.signInWithPassword({ email: m, password: p }); if (error) return showErr($('#loginErr'), 'E-mail ou mot de passe incorrect.'); const r = await entrer(c, (await c.auth.getUser()).data.user); if (r) showErr($('#loginErr'), r); }); });

$('#forgot').addEventListener('click', async () => { const m = $('#lgMail').value.trim().toLowerCase(); if (!m) return showErr($('#loginErr'), 'Entre ton e-mail, puis clique sur « Mot de passe oublié ».'); const c = await loadSb(); if (!c) return soon($('#loginErr')); await c.auth.resetPasswordForEmail(m, { redirectTo: location.origin + '/#connexion' }); toast('Un lien pour choisir un nouveau mot de passe vient de partir par e-mail.'); });
let sb = null;
const loadSb = () => new Promise(ok => { if (sb || !CFG.supabaseUrl || !CFG.ouvert) return ok(sb); const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'; sc.onload = () => { sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey); ok(sb); }; sc.onerror = () => { noter('probleme', 'hors_ligne', 'La connexion au serveur n’a pas démarré.'); ok(null); }; document.head.appendChild(sc); });
/* accès revérifié auprès du serveur à chaque ouverture de l'espace et avant chaque vidéo : un abonnement résilié ne garde plus l'accès.
   Si le serveur ne répond pas, le client déjà vérifié depuis moins de 72 h continue de travailler. */
let accesLe = 0, accesEnCours = null;
const fermerEspace = (page, champ, msg) => { main.stop(); db.session = null; save(); location.hash = page; setTimeout(() => showErr($(champ), msg), 60); return false; };
function verifierAcces() {
  const email = db.session; if (!email) return Promise.resolve(false); if (Date.now() - accesLe < 6e5) return Promise.resolve(true);
  return accesEnCours || (accesEnCours = (async () => {
    const d = db.data[email], panne = () => Date.now() - (d.vuLe || 0) < 2592e5 || fermerEspace('connexion', '#loginErr', 'Impossible de vérifier ton accès. Vérifie ta connexion internet, puis reconnecte-toi.');
    const c = await loadSb(); if (!c) return panne(); const ses = (await c.auth.getSession()).data.session;
    if (!ses || (ses.user.email || '').toLowerCase() !== email) return navigator.onLine === false ? panne() : fermerEspace('connexion', '#loginErr', 'Reconnecte-toi pour ouvrir ton espace.');
    let a = null; try { a = await (await fetch(CFG.supabaseUrl + '/functions/v1/mouvia-acces', { method: 'POST', headers: { apikey: CFG.supabaseAnonKey, Authorization: 'Bearer ' + ses.access_token } })).json(); } catch (e) {}
    if (db.session !== email) return false; if (!a || a.erreur === 'serveur') return panne();
    if (a.acces) { const change = poserAdmin(d, a.admin); accesLe = d.vuLe = Date.now(); save(); if (change) route(); return true; }
    return a.erreur ? fermerEspace('connexion', '#loginErr', 'Ta session a expiré. Reconnecte-toi.') : fermerEspace('offre', '#payErr', 'Ton abonnement Mouvia n’est plus actif. Tes vidéos sont gardées sur cet appareil : réabonne-toi avec ton e-mail et ton mot de passe habituels pour les retrouver.');
  })().finally(() => { accesEnCours = null; }));
}
/* accès : comptes TrendSaaS (trendsaasN@gmail.com) ou abonnement Mouvia actif */
const TS_RE = /^trendsaas\d+@gmail\.com$/;
async function entrer(c, u) {
  if (!u || !u.email) return 'Connexion impossible, réessaie.';
  const email = u.email.toLowerCase(); let origin = 'trendsaas', admin = false;
  if (!TS_RE.test(email)) {
    let acc = {}; try { const tk = (await c.auth.getSession()).data.session?.access_token || ''; const rr = await fetch(CFG.supabaseUrl + '/functions/v1/mouvia-acces', { method: 'POST', headers: { apikey: CFG.supabaseAnonKey, Authorization: 'Bearer ' + tk } }); acc = await rr.json(); } catch (e) { acc = {}; }
    if (!acc.acces) { let nx = ''; try { nx = localStorage.getItem('mouvia.next') || ''; localStorage.removeItem('mouvia.next'); } catch (e) {} if (nx === 'paiement') { toCheckout(email); return ''; } await c.auth.signOut(); return 'Pas encore d’abonnement Mouvia avec ce compte. Client TrendSaaS : utilise l’e-mail et le mot de passe reçus.'; }
    origin = 'mouvia'; admin = !!acc.admin;
  }
  accesLe = Date.now(); db.accounts[email] = { origin }; let site = ''; try { site = localStorage.getItem('mouvia.site') || ''; } catch (e) {}
  ensureData(email, newBrand(site), origin); db.data[email].vuLe = Date.now(); poserAdmin(db.data[email], admin); login(email);
  if (origin === 'trendsaas') lien({ action: 'lire' }).then(r => { if (r && r.fiche && db.data[email]) { appliquerIdee(db.data[email], r.fiche); if (location.hash === '#espace-creer') renderCreer(); } });
  return '';
}
if (!CFG.google) { ['#gLogin', '#gSignup'].forEach(id => { const b = $(id); if (!b) return; b.hidden = true; const n = b.nextElementSibling; if (n && n.classList.contains('sep')) n.hidden = true; }); const t = $('#v-connexion .soft'); if (t) t.textContent = 'Avec ton e-mail et ton mot de passe.'; }
const soon = el => showErr(el, 'Mouvia ouvre très bientôt. Client TrendSaaS : tes identifiants arrivent par e-mail dès l’ouverture.');
const google = async (next, errEl) => { const c = await loadSb(); if (!c) return soon(errEl); try { localStorage.setItem('mouvia.next', next === '#paiement' ? 'paiement' : ''); } catch (e) {} noter('etape', 'google_clic'); await c.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + '/' } }); };
$('#gLogin').addEventListener('click', () => google('#espace-creer', $('#loginErr')));
$('#gSignup').addEventListener('click', () => { if (typeof FERME !== 'undefined' && FERME) return showErr($('#payErr'), 'Mouvia ouvre très bientôt : laisse ton e-mail juste en dessous, on te prévient.'); google('#paiement', $('#payErr')); });
const CHECKOUT = CFG.checkoutUrl || CFG.whopCheckoutUrl || '';
const toCheckout = email => { if (!CHECKOUT) return soon($('#payErr')); const u = new URL(CHECKOUT); if (email) u.searchParams.set(CFG.checkoutUrl ? 'prefilled_email' : 'email', email); noter('etape', 'paiement_ouvert'); location.href = u.toString(); };
/* liste d'attente tant que la vente n'est pas ouverte */
const FERME = !CFG.ouvert || !CHECKOUT;
if (FERME) { const b = $('#payForm button[type=submit]'); if (b) b.textContent = 'Me prévenir à l’ouverture'; const pp = $('#pyPass'); if (pp) pp.closest('.field').hidden = true; const sc = $('#payForm .secure'); if (sc) sc.textContent = 'Mouvia ouvre très bientôt. Laisse ton e-mail : on t’écrit le jour de l’ouverture.'; }
const attente = async (m, site) => { try { const r = await fetch(CFG.supabaseUrl + '/rest/v1/mouvia_attente', { method: 'POST', headers: { apikey: CFG.supabaseAnonKey, 'Content-Type': 'application/json', Prefer: 'return=minimal,resolution=ignore-duplicates' }, body: JSON.stringify({ email: m, site: site || null, source: 'site' }) }); if (!r.ok && r.status !== 409) throw 0; showErr($('#payErr'), ''); toast('C’est noté ! On t’écrit le jour de l’ouverture.'); $('#pyMail').value = ''; } catch (e) { soon($('#payErr')); } };
$('#payForm').addEventListener('submit', e => { e.preventDefault();
  const m = $('#pyMail').value.trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(m)) return showErr($('#payErr'), 'Entre un e-mail valide.');
  let site = ''; try { site = localStorage.getItem('mouvia.site') || ''; } catch (er) {}
  if (FERME) return attente(m, site.slice(0, 300));
  const pw = $('#pyPass').value; if (pw.length < 8) return showErr($('#payErr'), 'Choisis un mot de passe de 8 caractères minimum.');
  noter('etape', 'inscription_envoyee'); showErr($('#payErr'), ''); const bt = $('#payForm button[type=submit]'); bt.disabled = true; bt.textContent = 'Création du compte…';
  inscrire(m, pw).then(r => { bt.disabled = false; bt.textContent = 'Créer mon compte'; if (r) showErr($('#payErr'), r); }); });
/* compte d'abord, paiement ensuite */
async function inscrire(m, pw) {
  const c = await loadSb(); if (!c) return 'Réessaie dans un instant.';
  let j = {}; try { const rr = await fetch(CFG.supabaseUrl + '/functions/v1/mouvia-inscription', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CFG.supabaseAnonKey }, body: JSON.stringify({ email: m, mdp: pw }) }); j = await rr.json(); } catch (er) { return 'Connexion impossible, réessaie.'; }
  if (j.erreur) return j.erreur === 'email' ? 'Entre un e-mail valide.' : 'Ça n’a pas marché, réessaie.';
  const { error } = await c.auth.signInWithPassword({ email: m, password: pw });
  if (error) return j.existe ? 'Tu as déjà un compte avec cet e-mail : connecte-toi (lien plus bas) ou utilise ton mot de passe habituel.' : 'Ça n’a pas marché, réessaie.';
  try { localStorage.setItem('mouvia.next', 'paiement'); } catch (er) {}
  return entrer(c, (await c.auth.getUser()).data.user);
}

/* ---------- après paiement Stripe : choisir son mot de passe ---------- */
const SID = new URLSearchParams(location.search).get('sid') || '';
let bvEmail = '';
const activer = async mdp => { const r = await fetch(CFG.supabaseUrl + '/functions/v1/mouvia-activer', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CFG.supabaseAnonKey }, body: JSON.stringify({ sid: SID, mdp: mdp || '' }) }); let j = {}; try { j = await r.json(); } catch (e) {} return j; };
async function bienvenue() {
  const info = $('#bvInfo'), form = $('#bvForm'), souci = m => { info.textContent = m; noter('probleme', 'paiement', m); }; form.hidden = true; showErr($('#bvErr'), '');
  if (!SID) { souci('Lien incomplet. Connecte-toi, ou écris-nous à contact@mouviaa.com.'); return; }
  info.textContent = 'On vérifie ton paiement…';
  for (let i = 0; i < 15; i++) {
    const j = await activer('');
    if (j.email) { bvEmail = j.email;
      if (j.existe) { const c0 = await loadSb(); const u0 = c0 && (await c0.auth.getUser()).data.user; if (u0 && (u0.email || '').toLowerCase() === j.email) { info.textContent = 'Paiement reçu ! On ouvre ton espace…'; history.replaceState(null, '', location.pathname + '#bienvenue'); const r0 = await entrer(c0, u0); if (r0) info.textContent = r0; return; }
        info.textContent = `Paiement reçu ! Ton compte ${j.email} existe déjà : connecte-toi avec ton mot de passe habituel (ou Google).`; $('#lgMail').value = j.email; setTimeout(() => { location.hash = 'connexion'; }, 2500); return; }
      info.textContent = `Paiement reçu pour ${j.email}. Choisis ton mot de passe pour entrer.`; form.hidden = false; $('#bvPass').focus(); return; }
    if (j.erreur === 'inactif') { souci('Ce paiement n’est plus actif. Écris-nous à contact@mouviaa.com.'); return; }
    if (j.erreur === 'lien') { souci('Lien incomplet. Écris-nous à contact@mouviaa.com.'); return; }
    await new Promise(z => setTimeout(z, 2000));
  }
  souci('Ton paiement met plus de temps que prévu à arriver. Recharge cette page dans une minute, ou écris-nous à contact@mouviaa.com.');
}
$('#bvForm').addEventListener('submit', async e => { e.preventDefault(); const p = $('#bvPass').value;
  if (p.length < 8) return showErr($('#bvErr'), '8 caractères minimum.');
  const b = $('#bvForm button'); b.disabled = true;
  const j = await activer(p);
  if (!j.cree && !j.existe) { b.disabled = false; return showErr($('#bvErr'), 'Ça n’a pas marché. Réessaie, ou écris-nous à contact@mouviaa.com.'); }
  const c = await loadSb(); const { error } = await c.auth.signInWithPassword({ email: bvEmail, password: p });
  b.disabled = false; if (error) { $('#lgMail').value = bvEmail; location.hash = 'connexion'; return; }
  history.replaceState(null, '', location.pathname + '#bienvenue'); const r = await entrer(c, (await c.auth.getUser()).data.user); if (r) showErr($('#bvErr'), r); });

/* ---------- espace ---------- */
let cur = { style: 'pb', hookSet: 0, hook: 0, voice: 'Lucas', dur: 20, own: '', last: null };
/* valeurs de secours tant que le client n'a pas rempli sa marque (rien n'est bloquant) */
const FB = { what: 'ton offre', who: 'entrepreneurs', pb: 'perdre du temps chaque semaine' };
const B = () => { const b = me().brand; return { ...b, what: b.what || FB.what, who: b.who || FB.who, pb: b.pb || FB.pb }; };
function openPane(p) {
  $('#appNav').innerHTML = `<a class="newvid" href="#espace-creer"><span>+</span> Nouvelle vidéo</a>` + panes().map(([id, l, ic]) => `<button data-p="${id}" class="${id === p ? 'on' : ''}" ${id === p ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24">${ic}</svg><span class="l">${l}</span><span class="s">${SHORT[id]}</span></button>`).join('') + `<a class="b44" href="https://base44.com" rel="noopener"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8"/></svg>Mon site sur Base44</a>`;
  $('#appNav').classList.toggle('adm', !!me().admin);
  $$('#appNav button').forEach(b => b.addEventListener('click', () => location.hash = 'espace-' + b.dataset.p));
  $$('.pane').forEach(x => x.classList.toggle('on', x.id === 'p-' + p));
  quota();
  ({ creer: renderCreer, plan: renderPlan, videos: renderVideos, carrousels: renderCarr, marque: renderMarque, compte: renderCompte, admin: renderAdmin })[p]();
  const d0 = me(), b0 = d0.brand; if (!d0.onbSkip && d0.origin === 'trendsaas' && (!b0.what || !b0.who || !b0.pb)) openOnb();
}
/* chiffres du site, pour le compte admin seulement (fichier admin.js chargé à la demande) */
async function renderAdmin() {
  if (!window.MouviaAdmin) await new Promise(ok => { const sc = document.createElement('script'); sc.src = 'admin.js?v=2512a'; sc.onload = sc.onerror = ok; document.head.appendChild(sc); });
  if (!window.MouviaAdmin) return toast('L’espace admin n’a pas pu se charger. Recharge la page.');
  window.MouviaAdmin.ouvrir(async corps => { const c = await loadSb(); if (!c) return { erreur: 'reseau' };
    try { const tk = (await c.auth.getSession()).data.session?.access_token || ''; return await (await fetch(CFG.supabaseUrl + '/functions/v1/mouvia-admin', { method: 'POST', headers: { apikey: CFG.supabaseAnonKey, Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json' }, body: JSON.stringify(corps) })).json(); } catch (e) { return { erreur: 'reseau' }; } });
}
function quota() { const d = me(), u = usedNow(d); $('#qText').textContent = `${u} / ${QUOTA} vidéos ce mois`; $('#mq').textContent = `${QUOTA - u} crédits`; $('#qBar').style.width = Math.min(100, u / QUOTA * 100) + '%'; $('#qOrigin').textContent = d.admin ? 'Compte admin, accès complet' : d.origin === 'trendsaas' ? 'Accès compris avec TrendSaaS' : 'Abonnement Mouvia · 30 €/mois'; }

function hookList() { const b = B(); return HOOKS[cur.hookSet].map(([tag, f]) => ({ tag, text: parler(b, f(b)).replace(/ ([?!:;])/g, '\u00a0$1') })); }
function currentHook() { return cur.own || hookList()[cur.hook].text; }
function draft() { const b = B(); const hook = currentHook(); return { brand: { ...b }, style: cur.style, hook, voice: cur.voice, dur: cur.dur, script: makeScript(b, hook, cur.style, cur.dur) }; }
async function lien(body) {
  const c = await loadSb(); if (!c) return { erreur: 'hors ligne' };
  try { const tk = (await c.auth.getSession()).data.session?.access_token || ''; const rr = await fetch(CFG.supabaseUrl + '/functions/v1/mouvia-lien', { method: 'POST', headers: { apikey: CFG.supabaseAnonKey, Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); return await rr.json(); } catch (e) { return { erreur: 'reseau' }; }
}
function appliquerIdee(d, f) {
  if (!f || !f.idee_titre) return;
  d.ts = { mail: f.client_email || '', nom: f.client_nom || '', idee: f.idee_titre, det: f.idee_details || '' };
  if (!d.brand.whatFromTs || d.brand.whatFromTs === d.brand.what) { d.brand.what = f.idee_titre; d.brand.whatFromTs = f.idee_titre; }
  save();
}
function renderTsLink() {
  const d = me(), box = $('#tsLink'); if (!box) return;
  if (!d || d.origin !== 'trendsaas') { box.hidden = true; return; }
  box.hidden = false; const lie = !!(d.ts && d.ts.idee), ed = box.dataset.edit === '1';
  box.classList.toggle('done', lie && !ed);
  $('#tsForm').hidden = lie && !ed; $('#tsEdit').hidden = !lie || ed;
  box.querySelector('.tsl-t').textContent = lie ? `Ton idée : ${d.ts.idee}` : 'Relie ton idée TrendSaaS à Mouvia';
  $('#tsSub').textContent = lie ? 'Reliée à ton compte TrendSaaS. Tes accroches, ton plan et tes carrousels partent de cette idée.' : '30 secondes : tes vidéos, ton plan et tes carrousels partent de ton idée.';
  if (ed || !lie) { const t = d.ts || {}; $('#tsMail').value = t.mail || ''; $('#tsNom').value = t.nom || ''; $('#tsIdee').value = t.idee || ''; $('#tsDet').value = t.det || ''; }
}
$('#tsEdit') && $('#tsEdit').addEventListener('click', () => { $('#tsLink').dataset.edit = '1'; renderTsLink(); });
$('#tsForm') && $('#tsForm').addEventListener('submit', async e => {
  e.preventDefault(); const err = $('#tsErr'); err.textContent = ''; const bt = $('#tsForm button[type=submit]'); bt.disabled = true; bt.textContent = 'Enregistrement…';
  const res = await lien({ action: 'lier', client_email: $('#tsMail').value, nom: $('#tsNom').value, idee_titre: $('#tsIdee').value, idee_details: $('#tsDet').value });
  bt.disabled = false; bt.textContent = 'Relier mon idée';
  if (!res.fiche) { err.textContent = res.erreur === 'email deja lie' ? 'Cet e-mail est déjà relié à un autre identifiant. Écris au support.' : res.erreur === 'email' ? 'E-mail invalide.' : 'Impossible d’enregistrer, réessaie.'; return; }
  appliquerIdee(me(), res.fiche); $('#tsLink').dataset.edit = ''; toast('Idée reliée. Tes accroches sont mises à jour.'); renderCreer();
});

function renderCreer() {
  renderTsLink();
  const b = B();
  $('#siteUrl').textContent = b.url;
  $('#siteOk').textContent = 'Site reconnu';
  $('#styles').innerHTML = STYLES.map(([id, n, d]) => `<button class="opt ${id === cur.style ? 'on' : ''}" data-s="${id}" aria-pressed="${id === cur.style}"><b>${n}</b><span>${d}</span></button>`).join('');
  $$('#styles .opt').forEach(x => x.addEventListener('click', () => { cur.style = x.dataset.s; renderCreer(); }));
  $('#hooks').innerHTML = (cur.own ? [{ tag: 'Le tien', text: cur.own, own: 1 }] : []).concat(hookList()).map((h, i) => { const on = cur.own ? h.own : i === cur.hook; return `<button class="hk ${on ? 'on' : ''}" data-i="${h.own ? -1 : (cur.own ? i - 1 : i)}" aria-pressed="${!!on}"><small>${esc(h.tag)}</small><span>« ${esc(h.text)} »</span></button>`; }).join('');
  $$('#hooks .hk').forEach(x => x.addEventListener('click', () => { const i = +x.dataset.i; if (i >= 0) { cur.hook = i; cur.own = ''; } renderCreer(); }));
  { const m = me().brand, vide = !m.what || !m.who || !m.pb, box = $('#manque'); box.hidden = !vide; if (vide && !box.dataset.pret) { box.dataset.pret = 1; $('#mqWhat').value = m.what; $('#mqWho').value = m.who; $('#mqPb').value = m.pb; } }
  $('#voices').innerHTML = VOICES.map(([n, d]) => `<button class="chip ${n === cur.voice ? 'on' : ''}" data-v="${n}" aria-pressed="${n === cur.voice}">${n} · ${d}</button>`).join('');
  $$('#voices .chip').forEach(x => x.addEventListener('click', () => { cur.voice = x.dataset.v; renderCreer(); }));
  $('#durs').innerHTML = DURS.map(n => `<button class="chip ${n === cur.dur ? 'on' : ''}" data-d="${n}" aria-pressed="${n === cur.dur}">${n} s</button>`).join('');
  $$('#durs .chip').forEach(x => x.addEventListener('click', () => { cur.dur = +x.dataset.d; renderCreer(); }));
  const left = QUOTA - usedNow(me());
  $('#gen').disabled = left <= 0; $('#gen').textContent = left > 0 ? 'Générer ma vidéo · 1 crédit' : 'Plus de crédit ce mois';
  if (!cur.last) { main.load(draft()); $('#done').hidden = true; $('#cvStatus').textContent = 'Aperçu de ta vidéo. Touche pour lire.'; }
}
$('#manque').addEventListener('submit', e => { e.preventDefault(); const d = me(), v = id => $(id).value.trim().replace(/[.!]+$/, '');
  if (!v('#mqWhat') || !v('#mqWho') || !v('#mqPb')) return toast('Remplis les trois lignes.');
  Object.assign(d.brand, { what: v('#mqWhat'), who: v('#mqWho').replace(/^(les|des|aux) /i, ''), pb: v('#mqPb').replace(/^(de |d’|d')/i, '') }); save(); $('#manque').dataset.pret = ''; cur.last = null; cur.own = ''; renderCreer(); toast('C’est noté. Tes accroches parlent de ton site.'); });
$('#moreHooks').addEventListener('click', () => { cur.hookSet = (cur.hookSet + 1) % HOOKS.length; cur.hook = 0; cur.own = ''; cur.last = null; renderCreer(); });
$('#ownHook').addEventListener('click', () => { $('#ownTxt').value = cur.own; $('#hookModal').classList.add('on'); $('#ownTxt').focus(); });
$('#ownNo').addEventListener('click', () => $('#hookModal').classList.remove('on'));
$('#ownOk').addEventListener('click', () => { const v = $('#ownTxt').value.trim(); if (v) { cur.own = v; cur.last = null; } $('#hookModal').classList.remove('on'); renderCreer(); });
$('#listen').addEventListener('click', () => { try { const s = speechSynthesis; s.cancel(); const u = new SpeechSynthesisUtterance(currentHook()); u.lang = 'fr-FR'; const fr = s.getVoices().filter(v => v.lang.startsWith('fr')); const i = VOICES.findIndex(v => v[0] === cur.voice); if (fr.length) u.voice = fr[i % fr.length]; u.rate = cur.voice === 'Hugo' ? 1.12 : 1; s.speak(u); toast('Extrait lu par la voix de ton navigateur. Sur le site en ligne : voix ElevenLabs.'); } catch (e) { toast('La lecture de voix n’est pas disponible ici.'); } });
['#styles', '#voices', '#durs', '#hooks'].forEach(s => $(s).addEventListener('click', () => { cur.last = null; }, true));
const STEPS = ['Ton site mis en scène', 'Accroche et script écrits', 'Sous-titres animés', 'Vidéo montée'];
async function generate(fromScript) {
  const d = me(); if (QUOTA - usedNow(d) <= 0) return toast('Plus de crédit ce mois.');
  $('#gen').disabled = true; const acces = await verifierAcces(); $('#gen').disabled = false; if (!acces) return;
  const v = draft(); if (fromScript) v.script = fromScript.slice(0, 600);
  v.id = Date.now().toString(36); v.date = today(); v.caption = makeCaption(v.brand, v.hook);
  $('#gen').disabled = true; $('#done').hidden = true; main.stop();
  const pg = $('#prog'); pg.hidden = false; pg.innerHTML = STEPS.map(s => `<div><i></i>${s}</div>`).join('');
  $('#cvStatus').textContent = 'Mouvia prépare ta vidéo…'; if (matchMedia('(max-width:1100px)').matches) $('.preview').scrollIntoView({ behavior: 'smooth', block: 'start' });
  STEPS.forEach((_, i) => setTimeout(() => pg.children[i].classList.add('ok'), 600 * (i + 1)));
  setTimeout(() => {
    d.used[monthKey()] = usedNow(d) + 1; d.videos.unshift(v); save(); quota();
    cur.last = v; pg.hidden = true; $('#gen').disabled = false;
    $('#done').hidden = false; $('#cap').textContent = v.caption; $('#script').value = v.script; $('#scriptN').textContent = v.script.length; $('#editBox').hidden = true;
    $('#cvStatus').textContent = `Vidéo prête · ${v.dur} s · format TikTok 1080 × 1920`; main.load(v); main.t = 0; main.play();
    $('#gen').textContent = 'Créer une autre vidéo · 1 crédit';
  }, 600 * STEPS.length + 400);
}
$('#gen').addEventListener('click', () => generate());
$('#editTxt').addEventListener('click', () => { $('#editBox').hidden = !$('#editBox').hidden; });
$('#script').addEventListener('input', e => { $('#scriptN').textContent = e.target.value.length; });
$('#redo').addEventListener('click', () => generate($('#script').value));
const copy = (txt, ok) => { try { navigator.clipboard.writeText(txt).then(() => toast(ok), () => toast('Copie refusée par le navigateur.')); } catch (e) { toast('Copie refusée par le navigateur.'); } };
$('#copyCap').addEventListener('click', () => copy($('#cap').textContent, 'Légende copiée.'));
$('#dl').addEventListener('click', () => { if (cur.last) exportVideo(cur.last); else toast('Crée d’abord une vidéo.'); });

function renderPlan() {
  const b = B(), d = me(); cur.week = cur.week || 0; const w = cur.week;
  $('#planHead').innerHTML = [['Ta niche', cap(b.who)], ['Le problème que tu règles', cap(b.pb)], ['Ton objectif du mois', 'Tes 10 premiers inscrits']].map(([k, v]) => `<div class="card" style="padding:20px"><div class="note" style="font-weight:600">${k}</div><b style="font-size:17px">${esc(v)}</b></div>`).join('');
  $('#wtabs').innerHTML = WEEKS.map((g, i) => { const n = DAYS.filter((_, j) => d.done[i + '-' + j]).length; return `<button class="${i === w ? 'on' : ''}" data-w="${i}" aria-pressed="${i === w}"><b>Semaine ${i + 1} · ${n}/7</b><small>${g}</small></button>`; }).join('');
  $$('#wtabs button').forEach(x => x.addEventListener('click', () => { cur.week = +x.dataset.w; renderPlan(); }));
  $('#days').innerHTML = DAYS.map((day, j) => { const k = w + '-' + j, on = !!d.done[k], st = STYLES.find(s => s[0] === WEEK_STYLE[w][j]); return `<div class="day"><button class="tick ${on ? 'on' : ''}" data-k="${k}" aria-pressed="${on}" aria-label="${on ? 'Marquer comme pas fait' : 'Marquer comme fait'} : ${day}">${on ? '✓' : ''}</button><div class="bd"><div><b>${day}</b> <span class="note">${st[1]} · à tester vers ${HOURS[j]}</span></div><b style="font-size:16px">« ${esc(planHook(b, w, j))} »</b><span class="small soft">Action du jour : ${ACTIONS[j]}</span></div><button class="btn ghost" data-w="${w}" data-j="${j}">Créer</button></div>`; }).join('');
  $$('#days .tick').forEach(x => x.addEventListener('click', () => { d.done[x.dataset.k] = !d.done[x.dataset.k]; save(); renderPlan(); }));
  $$('#days .btn').forEach(x => x.addEventListener('click', () => { const ww = +x.dataset.w, j = +x.dataset.j; cur.own = planHook(b, ww, j); cur.style = WEEK_STYLE[ww][j]; cur.last = null; location.hash = 'espace-creer'; }));
  $('#bio').textContent = `${cap(b.what)}. Pour les ${b.who}. ${parler(b, 'Essaie')}, le lien est juste ici.`;
  const kp = d.kpi[w] || {};
  $('#kpis').innerHTML = [['vues', 'Vues'], ['clics', 'Clics sur ton lien'], ['inscrits', 'Inscrits']].map(([id, l]) => `<div class="kpi"><label for="k-${id}">${l}</label><input class="in" id="k-${id}" data-id="${id}" type="number" inputmode="numeric" min="0" placeholder="0" value="${esc(kp[id] ?? '')}"></div>`).join('');
  $$('#kpis input').forEach(x => x.addEventListener('change', () => { d.kpi[w] = { ...(d.kpi[w] || {}), [x.dataset.id]: x.value }; save(); toast('Chiffres enregistrés.'); }));
}
$('#copyBio').addEventListener('click', () => copy($('#bio').textContent, 'Bio copiée.'));

function renderVideos() {
  const d = me(); $('#vidCount').textContent = d.videos.length ? `${d.videos.length} vidéo${d.videos.length > 1 ? 's' : ''}. Touche une vidéo pour la lire.` : '';
  if (!d.videos.length) { $('#vids').innerHTML = `<div class="empty" style="grid-column:1/-1"><b style="font-size:18px">Pas encore de vidéo</b><span>Ta première vidéo est à deux clics.</span><a class="btn" href="#espace-creer">Créer ma première vidéo</a></div>`; return; }
  $('#vids').innerHTML = d.videos.map(v => `<div class="vid"><canvas width="540" height="960" data-id="${esc(v.id)}" aria-label="Lire la vidéo"></canvas><div class="small"><b>${esc(v.hook)}</b></div><div class="note">${esc(v.date)} · ${STYLES.find(s => s[0] === v.style)[1]} · ${v.dur} s</div><div class="r"><button class="btn dark" data-a="dl">Télécharger</button><button class="btn ghost" data-a="cap" data-id="${esc(v.id)}">Légende</button><button class="btn ghost" data-a="del" data-id="${esc(v.id)}" aria-label="Supprimer">✕</button></div></div>`).join('');
  const players = {};
  $$('#vids canvas').forEach(cv => { const v = d.videos.find(x => x.id === cv.dataset.id); const p = players[v.id] = new Player(cv); p.load(v); cv.addEventListener('click', () => { Object.values(players).forEach(o => o !== p && o.stop()); p.toggle(); }); });
  $$('#vids [data-a]').forEach(bt => bt.addEventListener('click', () => { const id = bt.dataset.id, a = bt.dataset.a;
    const v = d.videos.find(x => x.id === id); if (a === 'dl') return exportVideo(v); if (a === 'cap') return copy(v.caption, 'Légende copiée.');
    if (a === 'del') { d.videos = d.videos.filter(x => x.id !== id); save(); renderVideos(); toast('Vidéo supprimée.'); } }));
}

const CARS = b => [
  { nom: 'Le problème', s: [['titre', `${cap(b.pb)}, encore ?`], ['texte', `Si tu fais partie des ${b.who}, ça te parle.`], ['texte', 'Et si c’était fini ?'], ['site', cap(b.what)], ['fin']] },
  { nom: 'Avant / après', s: [['titre', `Avant et après ${b.name}`], ['avant', cap(b.pb)], ['apres', cap(b.what)], ['fin']] },
  { nom: '3 questions', s: [['titre', '3 questions à te poser ce soir'], ['num', `Combien de fois par semaine tu te retrouves à ${b.pb} ?`, 1], ['num', 'Que ferais-tu de ce temps en plus ?', 2], ['num', 'Et si la solution existait déjà ?', 3], ['site', cap(b.what)], ['fin']] },
  { nom: 'C’est pour toi si', s: [['titre', 'C’est pour toi si…'], ['coche', `tu fais partie des ${b.who}`], ['coche', `tu en as marre ${de(b.pb)}`], ['coche', `tu cherches ${b.what}`], ['fin']] }
].map(c => ({ nom: parler(b, c.nom), s: c.s.map(([t, x, n]) => [t, x && parler(b, x), n]) }));
const CW = 1080, CH = 1350;
function dessinerSlide(x, b, sl, k) {
  const [type, txt, num] = sl[k], n = sl.length, sur = h => isDark(h) ? '#FFFFFF' : '#1D1D1F', F = f => `800 ${f}px Inter, system-ui, sans-serif`;
  const fond = type === 'titre' || type === 'apres' ? b.c1 : type === 'fin' ? b.c2 : type === 'avant' ? '#E6E6EC' : '#FFFFFF', enc = sur(fond);
  x.save(); x.beginPath(); x.rect(0, 0, CW, CH); x.clip(); x.fillStyle = fond; x.fillRect(0, 0, CW, CH);
  /* un ruban qui continue d'une image à l'autre, avec un rond à cheval sur le bord : il donne envie de glisser */
  const rond = (cx, cy, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); };
  { const c = fond.toLowerCase() === b.c2.toLowerCase() ? b.c1 : b.c2, yr = X => 1140 + 34 * Math.sin(X / CW * Math.PI * 2), g = k * CW; x.strokeStyle = c; x.lineWidth = 22; x.lineCap = 'round'; x.beginPath(); for (let X = k ? -20 : 96; X <= (k === n - 1 ? 420 : CW + 20); X += 10) x.lineTo(X, yr(X + g)); x.stroke(); if (k < n - 1) rond(CW, yr(0), 62, c); if (k) rond(0, yr(0), 62, c); }
  const lignes = (t, f, w) => { x.font = F(f); const o = []; let l = ''; for (const m of t.replace(/ ([?!:;])/g, '\u00a0$1').split(' ')) { const e = l ? l + ' ' + m : m; if (x.measureText(e).width > w && l) { o.push(l); l = m; } else l = e; } o.push(l); return o; };
  const ecrire = (t, f, y, w, hmax, bas) => { let L = lignes(t, f, w); while ((L.length * f * 1.04 > hmax || L.some(l => x.measureText(l).width > w)) && f > 46) { f -= 4; L = lignes(t, f, w); } x.letterSpacing = -f * .035 + 'px'; x.font = F(f); const y0 = bas ? y - (L.length - 1) * f * 1.04 : y + f * .8; L.forEach((l, i) => x.fillText(l, 84, y0 + i * f * 1.04)); x.letterSpacing = '0px'; return y0 + (L.length - 1) * f * 1.04; };
  x.textBaseline = 'alphabetic'; x.fillStyle = enc;
  if (type === 'titre') ecrire(txt, 158, 190, CW - 168, 700);
  if (type === 'texte') ecrire(txt, 138, 300, CW - 180, 700);
  if (type === 'num') { x.fillStyle = b.c1 === '#FFFFFF' ? '#1D1D1F' : b.c1; x.font = F(330); x.fillText(num, 72, 500); x.fillStyle = enc; ecrire(txt, 104, 570, CW - 190, 470); }
  if (type === 'coche') { rond(160, 400, 76, b.c1); x.strokeStyle = sur(b.c1); x.lineWidth = 20; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(126, 402); x.lineTo(152, 428); x.lineTo(198, 374); x.stroke(); x.fillStyle = enc; ecrire(txt, 116, 560, CW - 190, 460); }
  if (type === 'avant' || type === 'apres') { const l = type === 'avant' ? 'Avant' : 'Après'; x.globalAlpha = .62; x.font = F(64); x.fillText(l, 84, 330); x.globalAlpha = 1; ecrire(txt, 132, 390, CW - 190, 520); }
  if (type === 'site') { const y = ecrire(txt, 96, 170, CW - 168, 400) + 90, w = CW - 168, h = 1050 - y; x.save(); x.shadowColor = 'rgba(20,16,60,.28)'; x.shadowBlur = 70; x.shadowOffsetY = 34; x.fillStyle = '#fff'; rr(x, 84, y, w, h, 36); x.fill(); x.restore(); x.save(); rr(x, 84, y, w, h, 36); x.clip(); x.fillStyle = '#F1F1F6'; x.fillRect(84, y, w, 78); ['#D3D3DE', '#D3D3DE', '#D3D3DE'].forEach((c, i) => rond(130 + i * 36, y + 39, 11, c)); x.fillStyle = '#55555E'; x.font = '600 30px Inter, system-ui, sans-serif'; x.textAlign = 'center'; x.fillText(b.url, 84 + w / 2, y + 50); x.textAlign = 'left'; x.fillStyle = b.c1; x.fillRect(84, y + 78, w, h); x.fillStyle = sur(b.c1); const ty = y + 78 + (h - 78) / 2; let f = 92; x.font = F(f); while (x.measureText(b.name).width > w - 120 && f > 40) x.font = F(f -= 4); x.fillText(b.name, 140, ty); x.fillStyle = b.c2; rr(x, 140, ty + 44, 290, 92, 24); x.fill(); x.fillStyle = sur(b.c2); x.font = '700 38px Inter, system-ui, sans-serif'; x.fillText(parler(b, 'Essaie'), 190, ty + 103); x.restore(); }
  if (type === 'fin') { ecrire(b.name, 190, 330, CW - 168, 420); x.font = '600 50px Inter, system-ui, sans-serif'; x.fillText(b.url, 88, 800); x.fillStyle = b.c1; const t = 'Lien en bio'; x.font = '700 50px Inter, system-ui, sans-serif'; const w = x.measureText(t).width + 110; rr(x, 84, 870, w, 116, 58); x.fill(); x.fillStyle = sur(b.c1); x.fillText(t, 139, 945); }
  /* en bas : la marque et où on en est */
  if (type !== 'fin') { x.fillStyle = enc; x.font = '700 36px Inter, system-ui, sans-serif'; x.fillText(b.name, 84, CH - 84); }
  for (let j = 0; j < n; j++) { x.globalAlpha = j === k ? 1 : .28; x.fillStyle = enc; rr(x, CW - 84 - (n - j) * 30 + 14, CH - 104, j === k ? 16 : 16, 16, 8); x.fill(); } x.globalAlpha = 1;
  x.restore();
}
function renderCarr() {
  const b = B(), C = CARS(b), m = me().brand;
  $('#carrInfo').hidden = !!(m.what && m.who && m.pb);
  $('#carr').innerHTML = C.map((c, i) => `<article class="card car"><div class="bande" tabindex="0" role="group" aria-label="${esc(c.nom)}, ${c.s.length} images à faire glisser">${c.s.map((_, k) => `<canvas width="540" height="675" data-c="${i}" data-k="${k}"></canvas>`).join('')}</div><div class="car-b"><div><b>${esc(c.nom)}</b><span class="note">${c.s.length} images</span></div><button class="btn cta" data-d="${i}">Télécharger</button><button class="btn ghost" data-t="${i}">Copier la légende</button></div></article>`).join('');
  const peindre = () => $$('#carr canvas').forEach(cv => { const x = cv.getContext('2d'); x.setTransform(.5, 0, 0, .5, 0, 0); dessinerSlide(x, b, C[+cv.dataset.c].s, +cv.dataset.k); }); peindre(); document.fonts && document.fonts.ready.then(peindre);
  $$('#carr [data-d]').forEach(x => x.addEventListener('click', () => dlCarr(C[+x.dataset.d], b)));
  $$('#carr [data-t]').forEach(x => x.addEventListener('click', () => copy(`${C[+x.dataset.t].s[0][1]} ${cap(b.what)}. Lien en bio. ${tags(b)}`, 'Légende copiée.')));
}
function dlCarr(c, b) {
  const slug = c.nom.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  c.s.forEach((_, k) => setTimeout(() => { const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; dessinerSlide(cv.getContext('2d'), b, c.s, k);
    cv.toBlob(bl => { const a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = `${slug}-${k + 1}.png`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png'); }, k * 350));
  toast(`${c.s.length} images téléchargées, prêtes à poster.`);
}

const lireMarque = () => ({ ...me().brand, url: cleanUrl($('#bUrl').value) || me().brand.url, name: $('#bName').value.trim() || me().brand.name, what: $('#bWhat').value.trim(), who: $('#bWho').value.trim().replace(/^(les|des|aux) /i, ''), pb: $('#bPb').value.trim().replace(/[.!?]+$/, '').replace(/^(de |d’|d')/i, ''), c1: $('#bC1').value, c2: $('#bC2').value, ban: $('#bBan').value.trim(), tone: ($('#tone .chip.on') || {}).dataset?.v || 'tu' });
function apercuMarque() {
  const m = lireMarque(), b = { ...m, what: m.what || FB.what, who: m.who || FB.who, pb: m.pb || FB.pb }, hook = parler(b, HOOKS[0][0][1](b)), C = CARS(b);
  draw($('#mqVideo').getContext('2d'), { brand: b, style: 'pb', hook, dur: 20, script: makeScript(b, hook, 'pb', 20) }, 5);
  [['#mqCar1', 0, 0], ['#mqCar2', 0, 3]].forEach(([id, c, k]) => { const x = $(id).getContext('2d'); x.setTransform(.5, 0, 0, .5, 0, 0); dessinerSlide(x, b, C[c].s, k); });
  $$('#pals button').forEach(p => p.classList.toggle('on', p.dataset.a.toLowerCase() === m.c1.toLowerCase() && p.dataset.z.toLowerCase() === m.c2.toLowerCase()));
}
function renderMarque() {
  const b = me().brand; $('#bUrl').value = b.url; $('#bName').value = b.name; $('#bWhat').value = b.what; $('#bWho').value = b.who; $('#bPb').value = b.pb; $('#bC1').value = b.c1; $('#bC2').value = b.c2; $('#bBan').value = b.ban || '';
  $$('#tone .chip').forEach(c => c.classList.toggle('on', c.dataset.v === (b.tone || 'tu')));
  $('#pals').innerHTML = PAL.map(([a, z]) => `<button type="button" data-a="${a}" data-z="${z}" aria-label="Couleurs ${a} et ${z}"><i style="background:${a}"></i><i style="background:${z}"></i></button>`).join('');
  $$('#pals button').forEach(p => p.addEventListener('click', () => { $('#bC1').value = p.dataset.a; $('#bC2').value = p.dataset.z; apercuMarque(); }));
  apercuMarque(); document.fonts && document.fonts.ready.then(apercuMarque);
}
$$('#tone .chip').forEach(c => c.addEventListener('click', () => { $$('#tone .chip').forEach(x => x.classList.remove('on')); c.classList.add('on'); apercuMarque(); }));
$('#brandForm').addEventListener('input', apercuMarque);
$('#brandForm').addEventListener('submit', e => { e.preventDefault(); Object.assign(me().brand, lireMarque()); save(); cur.last = null; renderMarque(); toast('Marque enregistrée. Tes accroches, ton plan et tes carrousels sont à jour.'); });
$('#reanalyse').addEventListener('click', () => { const h = cleanUrl($('#bUrl').value); if (!h) return toast('Écris d’abord ton lien.'); $('#bName').value = nameFrom(h); apercuMarque(); });

function renderCompte() {
  const d = me(), u = usedNow(d), ts = d.origin === 'trendsaas';
  $('#accLine').textContent = `${db.session} · ${d.admin ? 'compte admin, accès complet sans paiement' : ts ? 'accès compris avec ton abonnement TrendSaaS' : 'abonnement Mouvia, 30 € par mois'}`;
  $('#usage').innerHTML = [['Vidéos ce mois', `${u} / ${QUOTA}`, u / QUOTA], ['Vidéos créées au total', d.videos.length, Math.min(1, d.videos.length / QUOTA)], ['Jours du plan cochés', `${Object.values(d.done).filter(Boolean).length} / 28`, Object.values(d.done).filter(Boolean).length / 28]].map(([l, v, p]) => `<div class="card" style="padding:20px;display:flex;flex-direction:column;gap:10px"><div style="display:flex;justify-content:space-between;gap:10px"><span class="soft">${l}</span><b>${v}</b></div><div class="meter"><i style="width:${Math.round(p * 100)}%"></i></div></div>`).join('');
  $('#accBox').innerHTML = d.admin ? `<b style="font-size:17px">Ton accès</b><p class="soft">Compte admin : tout est ouvert, comme pour un client qui paie, mais rien ne t’est facturé.</p>` : ts ? `<b style="font-size:17px">Ton accès</b><p class="soft">Mouvia est compris dans ton abonnement TrendSaaS. Tu le gères depuis ton espace TrendSaaS : si tu arrêtes TrendSaaS, ton accès Mouvia s'arrête à la fin de la période payée.</p>` : `<b style="font-size:17px">Ton abonnement</b><p class="soft">30 € par mois, sans engagement. Prochain paiement dans 1 mois.</p><div style="display:flex;flex-wrap:wrap;gap:10px"><button class="btn ghost" id="stopSub">Arrêter mon abonnement</button></div>`;
  const st = $('#stopSub'); if (st) st.addEventListener('click', () => { if (!CFG.portalUrl) return toast('Écris-nous à contact@mouviaa.com pour arrêter.'); const u = new URL(CFG.portalUrl); u.searchParams.set('prefilled_email', db.session || ''); window.open(u.toString(), '_blank', 'noopener'); });
}
$('#npSave').addEventListener('click', async () => { const p = $('#np1').value; if (p.length < 8) return toast('8 caractères minimum.'); const c = await loadSb(); if (!c) return toast('Réessaie dans un instant.'); const { error } = await c.auth.updateUser({ password: p }); if (error) return toast('Mot de passe non changé : reconnecte-toi puis réessaie.'); $('#np1').value = ''; toast('Mot de passe changé.'); });
['#logout', '#logout2'].forEach(id => $(id).addEventListener('click', () => { if (sb) sb.auth.signOut(); db.session = null; save(); cur = { style: 'pb', hookSet: 0, hook: 0, voice: 'Lucas', dur: 20, own: '', last: null }; location.hash = 'connexion'; }));

/* ---------- premier passage : analyse du site ---------- */
function openOnb() { if ($('#onb').classList.contains('on')) return; const b = me().brand; $('#oUrl').value = b.url === 'mon-site.base44.app' ? '' : b.url; $('#oWhat').value = b.what; $('#oWho').value = b.who; $('#oPb').value = b.pb; $('#anal').hidden = true; $('#onbGo').disabled = false; $('#onb').classList.add('on'); }
function skipOnb() { const d = me(); d.onbSkip = true; save(); $('#onb').classList.remove('on'); toast('Tu pourras compléter ta marque quand tu veux, dans « Ma marque ».'); }
$('#onbLater').addEventListener('click', skipOnb);
$('#onbForm').addEventListener('submit', e => { e.preventDefault();
  const url = cleanUrl($('#oUrl').value), what = $('#oWhat').value.trim(), who = $('#oWho').value.trim(), pb = $('#oPb').value.trim();
  if (!url && !what && !who && !pb) return skipOnb();
  showErr($('#onbErr'), ''); $('#onbGo').disabled = true;
  const st = ['Ton site enregistré', 'Tes couleurs choisies', 'Ton offre comprise', 'Ta cible comprise', 'Plan de 4 semaines prêt'];
  const an = $('#anal'); an.hidden = false; an.innerHTML = `<div class="prog">${st.map(s => `<div><i></i>${s}</div>`).join('')}</div>` + '';
  st.forEach((_, i) => setTimeout(() => an.querySelectorAll('.prog div')[i].classList.add('ok'), 450 * (i + 1)));
  setTimeout(() => { const d = me(); d.onbSkip = true; const nb = url && url !== d.brand.url ? newBrand(url) : d.brand; d.brand = { ...nb, what, who, pb }; save(); $('#onb').classList.remove('on'); cur.last = null; route(); toast('Ton site est analysé. Crée ta première vidéo.'); }, 450 * st.length + 400);
});

/* déjà connecté sur cet appareil : « Se connecter » et « Commencer » ouvrent directement l'espace (l'accès est revérifié par le serveur) */
if (me() && /^#(connexion|offre)$/.test(location.hash)) history.replaceState(null, '', '#espace-creer');
route();
if (retourGoogle) (async () => {
  const fin = m => { retourGoogle = false; history.replaceState(null, '', location.pathname); if (m) { location.hash = 'connexion'; showErr($('#loginErr'), m); } };
  if (/error=/.test(location.hash + location.search)) return fin('Connexion avec Google annulée ou refusée. Réessaie.');
  const c = await loadSb(); if (!c) return fin('Connexion impossible. Vérifie ta connexion internet, puis réessaie.');
  for (let i = 0; i < 20; i++) {
    const u = (await c.auth.getUser()).data.user;
    if (u) { const r = await entrer(c, u); retourGoogle = false; if (r) { location.hash = 'connexion'; showErr($('#loginErr'), r); } return; }
    await new Promise(z => setTimeout(z, 300));
  }
  fin('La connexion avec Google n’a pas abouti. Réessaie.');
})();
}
