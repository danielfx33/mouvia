{
/* Mouvia · rendu local et voix autorisée par le serveur. */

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
const TICKS = ['30 vidéos motion par mois', 'Voix française et sous-titres', '14 styles de vidéo', 'L’IA écrit pour ta cible', 'Plan d’acquisition sur 4 semaines', 'Carrousels à tes couleurs', 'Aucun filigrane', 'Sans engagement'];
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
/* ce qui a été lu sur le vrai site du client. Au « vous », on ne garde que les phrases qui ne tutoient pas. */
const dispo = (b, x) => x && !(b.tone === 'vous' && /(^|[^a-zà-ÿ])(tu|te|toi|ton|ta|tes|t[’'])([^a-zà-ÿ]|$)/i.test(x)) ? x : '';
const sesAccroches = b => (b.accroches || []).filter(x => dispo(b, x)).slice(0, 6);
const sesPhotos = new Map(); /* adresse → image prête pour la vidéo, null si elle ne peut pas servir */
function photo(u, pret) {
  if (!u) return null; const q = sesPhotos.get(u);
  if (q) { if (q.im === undefined && pret) q.suite.push(pret); return q.im || null; }
  const f = { im: undefined, suite: pret ? [pret] : [] }, im = new Image(); sesPhotos.set(u, f); im.crossOrigin = 'anonymous';
  const fin = x => { if (f.im !== undefined) return; f.im = x; f.suite.splice(0).forEach(g => g()); };
  im.onload = () => fin(im.naturalWidth ? im : null); im.onerror = () => fin(null); setTimeout(() => fin(null), 9000); im.src = u; return null;
}
const photosPretes = b => Promise.all([b.logo, ...(b.photos || []).slice(0, 4)].filter(Boolean).map(u => new Promise(ok => { if (photo(u, ok) || sesPhotos.get(u).im === null) ok(); })));
/* une image qui remplit son cadre sans être déformée */
const remplir = (c, im, x, y, w, h, r, entier) => { const k = (entier ? Math.min : Math.max)(w / im.naturalWidth, h / im.naturalHeight), a = im.naturalWidth * k, z = im.naturalHeight * k; c.save(); rr(c, x, y, w, h, r); c.clip(); c.drawImage(im, x + (w - a) / 2, y + (h - z) * (entier ? .5 : .3), a, z); c.restore(); };
const HOOKS = [
  [['Question', b => `Tu en as marre ${de(b.pb)} ?`], ['Appel', b => `${cap(b.who)}, regardez ça.`], ['Contre-pied', b => `Arrête ${de(b.pb)}. Fais plutôt ça.`], ['Démo', b => `Regarde comment marche ${b.name}.`], ['Promesse', b => `Ne plus ${b.pb}, c’est possible.`], ['Pari', b => `Je te parie que tu vas ${b.pb} encore ce soir.`]],
  [['Douleur', b => `${cap(b.pb)} ? Il y a plus simple.`], ['Miroir', b => `Tu passes encore ton temps à ${b.pb} ?`], ['Conseil', b => `${cap(b.who)}, gardez cette vidéo de côté.`], ['Liste', b => `3 raisons d’essayer ${b.name} ce soir.`], ['Offre', b => `${cap(b.what)}. Oui, ça existe.`], ['Partage', b => `Envoie ça à quelqu’un qui doit encore ${b.pb}.`]],
  [['Et si', b => `Et si tu arrêtais ${de(b.pb)} ?`], ['Avant / après', b => `Avant ${b.name}, et après.`], ['Défi', b => `Une semaine sans ${b.pb}. Tu tiens ?`], ['Recherche', b => `Tu cherches ${b.what} ?`], ['Vérité', b => `Le pire, pour les ${b.who} : ${b.pb}.`], ['Urgence', b => `Avant ${de(b.pb)} encore une fois, regarde ça.`]]
];
const STYLES = [['demo', 'Démo produit', 'Ton site, écran par écran.'], ['pb', 'Problème → solution', 'Une accroche, puis ton site.'], ['aa', 'Avant / après', 'Sans ton outil, puis avec.'], ['r3', '3 raisons', '3 arguments, un par écran.'], ['qr', 'Question / réponse', 'Tu réponds à un doute.'], ['new', 'Nouveauté', 'Tu annonces une fonction.']];
const VOICES = [['Nicolas', 'homme, posé'], ['Adina', 'femme, claire'], ['Audrey', 'femme, énergique'], ['Guillaume', 'homme, narrateur']];
/* Mouvia · moteur autonome. Temps en secondes, coordonnées 540 × 960. */
const MouviaMotion=(()=>{
const styles=[['orbit','Orbites','Un lancement produit en trois temps.'],['folio','Édition','Une couverture et un visuel pleine page.'],['deck','Parcours','Une démonstration guidée sur le site.']]
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>1-(1-clamp(x))**4,pi=Math.PI
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
function mix(a,b,x){const q=rgb(b);return '#'+rgb(a).map((v,i)=>Math.round(v+(q[i]-v)*x).toString(16).padStart(2,'0')).join('')}
function ink(h){return rgb(h).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0)>.19?'#0c1017':'#ffffff'}
function draw(c,v,time,photo){
 const b=v.brand,st=v.style,d=v.dur||15,t=clamp(time/d)*15
 const color=(x,s)=>/^#[0-9a-f]{6}$/i.test(x||'')?x:s
 const a=color(b.c1,'#153e37'),z=color(b.c2,'#deff79'),paper=mix(a,'#ffffff',.945),dark=mix(a,'#050813',.79)
 const name=b.name||'Votre marque',hook=v.hook||name,what=b.what||name,site=b.url||name,cta=b.cta||'Découvrir',q=st==='folio',p=st==='orbit'
 const box=(x,y,w,h,r,fill)=>{c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 const circ=(x,y,r,h)=>{c.fillStyle=h;c.beginPath();c.arc(x,y,r,0,2*pi);c.fill()}
 const save=f=>{c.save();f();c.restore()}
 const txt=(str,x,y,w,h,s,col,kind='',align='left')=>save(()=>{
  c.fillStyle=col;c.textAlign=align;c.textBaseline='middle'
  let rows,line,words=String(str).trim().split(/\s+/)
  for(;;s-=1){
   c.font=(kind==='serif'?'italic 500 ':kind==='mono'?'600 ':'800 ')+s+'px '+(kind==='serif'?'Georgia,serif':kind==='mono'?'Menlo,monospace':'"Helvetica Neue",Arial,sans-serif')
   rows=[];line=''
   for(let word of words){let test=line?line+' '+word:word;if(line&&c.measureText(test).width>w){rows.push(line);line=word}else line=test}
   rows.push(line)
   if(s<=9||(rows.length*s*1.08<=h&&rows.every(r=>c.measureText(r).width<=w)))break
  }
  rows.forEach((s0,i)=>c.fillText(s0,x,y+(i-(rows.length-1)/2)*s*1.08,w))
 })
 const centered=(s,y,w,h,size,col,k)=>txt(s,270,y,w,h,size,col,k,'center')
 function image(x,y,w,h,k){
  save(()=>{c.beginPath();c.roundRect(x,y,w,h,q?2:16);c.clip()
   if(photo&&photo.width&&photo.height){
    const scale=Math.max(w/photo.width,h/photo.height)*(1+.05*k),dh=photo.height*scale
    c.drawImage(photo,x+(w-photo.width*scale)/2,y+(h-dh)*clamp(k),photo.width*scale,dh)
   }else{
    const g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,z);g.addColorStop(1,a);box(x,y,w,h,0,g)
    c.translate(x+w/2,y+h/2);c.rotate(-.6+k*.85)
    for(let i=0;i<32;i++){let f=i/31;c.beginPath();c.ellipse(0,h*(f-.5)*.84,w*.43,h*.17,f*1.5,0,2*pi)
    c.fillStyle=mix(a,z,.5+.48*Math.cos(f*5+k*3));c.fill();c.strokeStyle=mix(z,'#ffffff',.48);c.lineWidth=.85;c.stroke()}
   }
  })
 }
 function windowCard(x,y,w,h,k){
  save(()=>{c.shadowColor='#080a192b';c.shadowBlur=30;c.shadowOffsetY=16;box(x,y,w,h,20,'#ffffff')})
  for(let i=0;i<3;i++)circ(x+21+i*12,y+23,3.8,mix(a,'#ffffff',.36+i*.16))
  txt(site,x+w*.55,y+23,w-143,20,12,dark,'mono','center')
  image(x+9,y+44,w-18,h-55,k)
 }
 function pill(y,fill,u){let w=348*ease(u);if(w<4)return;box(270-w/2,y-36,w,72,36,fill);if(w>304){txt(cta,258,y,223,52,24,ink(fill),'','center');txt('↗',396,y,30,32,25,ink(fill),'','center')}}
 const scene=t<4?0:t<10.5?1:2,local=t-[0,4,10.5][scene],u=ease(local/.95),k=local/[4,6.5,4.5][scene]
 const bg=p?[dark,paper,a][scene]:q?[paper,a,paper][scene]:[a,dark,z][scene],fg=ink(bg)
 c.save();c.beginPath();c.rect(0,0,540,960);c.clip();box(0,0,540,960,0,bg)
 if(p){
  let y=scene===1?476:scene===2?286:548
  save(()=>{c.translate(270,y+100*(1-u));c.rotate(t*.32);for(let i=0;i<11;i++){c.beginPath();c.ellipse(0,0,200+14*Math.sin(t+i),66+i*7,i*pi/11+t*.22,0,2*pi);c.strokeStyle=mix(bg,scene===1?a:z,.24+.05*i);c.lineWidth=1.6;c.stroke()}})
  circ(270+183*Math.cos(t*2),y+138*Math.sin(t*2),11,z)
  if(!scene){centered(hook,258+90*(1-u),430,220,72,fg);circ(270,y,87+5*Math.sin(t*3),z);centered(name.slice(0,1).toUpperCase(),y,128,102,90,ink(z))}
  if(scene===1){centered(what,233,424,184,47,fg);save(()=>{c.translate(270,540+220*(1-u));c.rotate(.06*Math.sin(t));windowCard(-180,-183,360,366,k)})}
  if(scene===2){circ(270,286,62,z);centered('↗',284,90,92,68,ink(z));centered(name,510,425,191,70,fg)}
 }else if(q){
  txt('N° 0'+(scene+1),42,134,120,21,15,fg,'mono');box(42,160,452*u,1,0,fg)
  if(scene===1){image(42,196,456,356,k);txt(what,42,665+50*(1-u),420,194,44,fg,'serif')}
  else{txt(scene?name:hook,40,284+45*(1-u),435,scene?162:220,69,fg,'serif')
   save(()=>{c.translate(270,scene?549:623);c.rotate(-.12+.19*k);box(-162,-151,324,302,1,'#ffffff');image(-152,-141,304,258,k);txt(site,-150,133,296,22,12,dark,'mono')})}
 }else{
  save(()=>{c.globalAlpha=.16;for(let i=0;i<=12;i++)for(let j=0;j<=21;j++)circ(6+i*44,(j*44+t*8)%960,1.4,fg)})
  if(!scene){box(38,171,115*u,10,5,z);txt(hook,36,351+66*(1-u),423,294,74,fg);save(()=>{c.translate(38,537+110*(1-u));c.rotate(-.08);windowCard(0,0,410,240,k)})}
  if(scene===1){windowCard(38,160+90*(1-u),441,386,k);box(38,582,80,40,20,z);txt('01',78,603,68,30,17,ink(z),'mono','center');txt(what,38,714,424,155,42,fg)
  let x=370-130*ease((local-1)/2),y=440-84*ease((local-1)/2);save(()=>{c.translate(x,y);c.fillStyle=z;c.beginPath();c.moveTo(0,0);c.lineTo(18,53);c.lineTo(27,30);c.lineTo(52,23);c.closePath();c.fill();c.strokeStyle=dark;c.lineWidth=2;c.stroke()})}
  if(scene===2){box(40,212,460,372,31,a);centered(name,365,376,193,65,ink(a));centered(site,518,380,37,18,ink(a),'mono')}
 }
 if(scene===2)pill(q?764:686,p?z:a,local-.45)
 txt(name,40,80,345,42,21,fg,q?'serif':'')
 for(let j=0;j<3;j++){box(40+j*151,875,143,4,2,mix(bg,fg,.19));if(j<=scene)box(40+j*151,875,143*(j===scene?k:1),4,2,fg)}
 if((scene!==2||st!=='deck')&&!(q&&!scene))centered(site,828,398,33,16,fg,'mono')
 for(let m of [4,10.5])if(Math.abs(t-m)<.38){let f=clamp((t-m+.38)/.76);box(0,-960+1920*f,540,960,0,q?z:scene===2?a:z)}
 c.restore()
}
return {styles,draw}
})()

STYLES.push(...MouviaMotion.styles);
/* les modèles « vrai motion » : js/motion-modeles.js (dessin), js/motion-client.js (site du client → film), js/motion-export.js (fichier) */
STYLES.unshift(...MVF.STYLES);
const estFilm = v => MVF.est(v.style), FILMS = new Map(), lignesFilm = v => v.lignes || MVF.lignes(v.style, v.brand, v.hook);
/* le film se prépare une fois, puis sert à l'aperçu, à la lecture et au fichier. brut : sans détourage, pour un premier aperçu immédiat */
const cleFilm = (v, brut) => { const b = v.brand, L = lignesFilm(v); return JSON.stringify([v.style, L, v.format, v.mots, b.name, b.what, b.metier, b.args, b.url, b.c1, b.c2, b.photos, (b.logo || '').slice(-40), b.pb, b.slogan, brut ? 1 : 0]); };
const filmPret = v => (FILMS.get(cleFilm(v)) || {}).F || (FILMS.get(cleFilm(v, true)) || {}).F || null;
function leFilm(v, brut = false) { if (v.style === 'ciel') brut = false; const cle = cleFilm(v, brut); let x = FILMS.get(cle); if (!x) { x = { F: null, suite: [] }; x.p = MVF.film(v.style, v.brand, lignesFilm(v), v.format, v.mots, { detourer: !brut }).then(F => { x.F = F; x.suite.splice(0).forEach(g => g()); return F; }, e => { console.error(e); FILMS.delete(cle); return null; }); FILMS.set(cle, x); if (FILMS.size > 4) FILMS.delete(FILMS.keys().next().value); } return x; }
const VUES = {}; /* image fixe d'un modèle ou d'une vidéo déjà faite */
const vue = (src, pret) => { let x = VUES[src]; if (!x) { x = VUES[src] = { im: null, suite: [] }; const i = new Image(); i.onload = () => { x.im = i; x.suite.splice(0).forEach(g => g()); }; i.src = src; } if (!x.im && pret) x.suite.push(pret); return x.im; };
const vueDe = v => v.vue || `img/modeles/vue-${v.style}.webp`;
const sonFilm = (x, v) => x.son ||= loadSound(v).then(s => MVE.son(x.F, s)).catch(e => { x.son = null; throw e; });
const styleMouvia = (v) => MouviaMotion.styles.some(([id])=>v.style===id);
const DURS = [15, 20, 30];
const bas = x => /^[A-ZÀ-Ý][a-zà-ÿ’' ]/.test(x) ? x[0].toLowerCase() + x.slice(1) : x;
const MIDS = {
  orbit: b => b.what,
  folio: b => b.what,
  deck: b => b.what,
  demo: b => dispo(b, b.phrase) || (b.lu ? `${b.name}, c’est ${b.what}.` : `Tu ouvres ${b.name}, tu remplis deux infos, et c’est prêt.`),
  pb: b => b.lu ? `Il y a plus simple. ${b.name}, c’est ${b.what}.` : `Le problème, c’est que tout le monde le fait à la main. ${b.name}, c’est ${b.what}.`,
  aa: b => b.lu ? `Avant : ${b.pb}. Après : ${b.what}.` : `Avant : des heures perdues. Après : ${b.what}.`,
  r3: b => (b.args || []).length > 2 ? `Un : ${bas(b.args[0])}. Deux : ${bas(b.args[1])}. Trois : ${bas(b.args[2])}.` : `Un : c’est simple. Deux : c’est rapide. Trois : c’est fait pour les ${b.who}.`,
  qr: b => `Est-ce que c’est compliqué ? Non. ${b.name}, c’est ${b.what}.`,
  new: b => `Nouveau sur ${b.name} : ${b.what}.`
};
/* « Vouvoiement » dans Ma marque : les phrases écrites par Mouvia passent au vous (jamais celles du client) */
const VOUS = [['Tu en as marre', 'Vous en avez marre'], ['tu en as marre', 'vous en avez marre'], ['Je te parie que tu vas', 'Je vous parie que vous allez'], ['Tu passes encore ton', 'Vous passez encore votre'], ['Et si tu arrêtais', 'Et si vous arrêtiez'], ['Arrête', 'Arrêtez'], ['Fais plutôt', 'Faites plutôt'], ['Regarde', 'Regardez'], ['regarde', 'regardez'], ['Envoie', 'Envoyez'], ['Tu tiens', 'Vous tenez'], ['Tu cherches', 'Vous cherchez'], ['Tu ouvres', 'Vous ouvrez'], ['tu remplis', 'vous remplissez'], ['tu fais partie', 'vous faites partie'], ['tu cherches', 'vous cherchez'], ['Tu te retrouves', 'Vous vous retrouvez'], ['tu te retrouves', 'vous vous retrouvez'], ['ferais-tu', 'feriez-vous'], ['à te poser', 'à vous poser'], ['pour toi', 'pour vous'], ['ça te parle', 'ça vous parle'], ['Essaie', 'Essayez']];
const parler = (b, t) => b.tone === 'vous' ? VOUS.reduce((s, [a, z]) => s.replace(new RegExp(a + '(?![a-zà-ÿ])', 'g'), z), t) : t;
MVF.STYLES.forEach(([id]) => { MIDS[id] = MIDS.pb; });
const makeScript = (b, hook, st, dur) => { let s = `${hook} ${parler(b, MIDS[st](b))}`; if (dur >= 25) s += ` Fait pour les ${b.who}.`; if (dur >= 40) s += ` Plus besoin de ${b.pb}.`; s += ' Le lien est en bio.'; if (b.ban) b.ban.split(',').map(w => w.trim()).filter(Boolean).forEach(w => { s = s.replace(new RegExp(w, 'gi'), '…'); }); return s.slice(0, 600); };
const tags = b => ['#' + (b.who.split(' ')[0] || 'business').normalize('NFD').replace(/[^\w]/g, ''), '#' + b.name.replace(/\s/g, '').toLowerCase(), '#astuce', '#entrepreneur'].join(' ');
const makeCaption = (b, hook) => `${hook} ${cap(b.what)}. Lien en bio. ${tags(b)}`;

const WEEKS = ['Te faire connaître', 'Montrer ton produit', 'Donner confiance', 'Convertir'];
const ACTIONS = ['mets le lien de ton site en bio.', 'réponds à tous tes commentaires dans l’heure.', 'commente 10 vidéos de ta niche.', 'épingle ta meilleure vidéo en haut de ton profil.', 'écris à 5 personnes qui ont commenté.', 'refais ta vidéo la plus vue avec une autre accroche.', 'note tes vues, tes clics et tes inscrits.'];
const HOURS = ['18 h', '19 h', '12 h 30', '18 h', '20 h', '11 h', '19 h'];
const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const WEEK_STYLE = [['pb', 'aa', 'pb', 'qr', 'pb', 'r3', 'aa'], ['demo', 'demo', 'aa', 'new', 'demo', 'r3', 'demo'], ['qr', 'qr', 'r3', 'qr', 'aa', 'qr', 'pb'], ['demo', 'new', 'r3', 'aa', 'pb', 'demo', 'qr']];
const colle = t => t.replace(/ ([?!:;])/g, '\u00a0$1');
const planHook = (b, w, d) => { const A = sesAccroches(b), n = Math.floor((w * 7 + d) / 2); /* un jour sur deux tant qu'il y en a : une phrase écrite d'après son site */ if (!((w * 7 + d) % 2) && A[n]) return A[n]; return parler(b, HOOKS[(w + d) % 3][(d + (d > 5 ? 1 : 0) + w * 2) % 6][1](b)); };

/* ---------- rendu canvas des vidéos ---------- */
const W = 540, H = 960;
const mots = s => s.replace(/\s+([?!:;»])/g, '\u00a0$1').split(/[ \n\t]+/).filter(Boolean);
const words = (script, D) => { const ws = mots(script); const tot = ws.reduce((a, w) => a + w.length + 3, 0); let t = 0.25; const span = D - 2.8; return ws.map(w => { const d = (w.length + 3) / tot * span; const o = { w, t }; t += d; return o; }); };
const ease = x => 1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 3);
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const wrap = (c, text, x, y, maxW, lh) => { const ws = text.split(' '); let line = '', lines = []; ws.forEach(w => { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }); lines.push(line); lines.forEach((l, i) => c.fillText(l, x, y + i * lh)); return lines.length; };
const isDark = hex => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 140; };
/* Six styles, six histoires (26/12). Tout part des mots et des couleurs du client. Les scènes suivent la voix :
   l'accroche se pose mot par mot, puis une couleur recouvre l'écran et la suite arrive. */
const mel = (h, k, z = 255) => { const n = parseInt(h.slice(1), 16), f = s => Math.round(((n >> s) & 255) * (1 - k) + z * k); return `rgb(${f(16)},${f(8)},${f(0)})`; };
const sur = h => isDark(h) ? '#FFFFFF' : '#1D1D1F';
const pose = (t, d = .55) => { const x = Math.min(Math.max(t / d, 0), 1); return x === 1 ? 1 : 1 - Math.pow(2, -9 * x) * Math.cos(x * 5.2); };
const POLICE = 'Inter, system-ui, sans-serif';
const decouper = (c, txt, f, w, gras = 800) => { c.font = `${gras} ${f}px ${POLICE}`; const L = [[]]; let l = 0; for (const m of txt.replace(/ ([?!:;»])/g, '\u00a0$1').split(' ')) { const k = c.measureText(m + ' ').width; if (l + k > w + f * .25 && L[L.length - 1].length) { L.push([]); l = 0; } L[L.length - 1].push(m); l += k; } return L; };
const ajuster = (c, txt, f, w, h, gras) => { let L = decouper(c, txt, f, w, gras); while (f > 22 && (L.length * f * 1.08 > h || L.some(l => c.measureText(l.join(' ')).width > w))) { f -= 2; L = decouper(c, txt, f, w, gras); } return [f, L]; };
/* un texte qui se pose mot par mot ; quand[i] = l'instant du mot i. Renvoie le bas du texte. */
function poserTexte(c, t, txt, o) {
  const [f, L] = ajuster(c, txt, o.f, o.w || W - 88, o.h || 400, o.gras); c.save(); c.textBaseline = 'alphabetic'; c.letterSpacing = -f * .035 + 'px'; c.font = `${o.gras || 800} ${f}px ${POLICE}`;
  const x0 = o.x ?? 44, y0 = o.milieu ? o.y - (L.length - 1) * f * .54 + f * .34 : o.y + f * .8; let i = 0; const n = L.reduce((a, l) => a + l.length, 0);
  L.forEach((l, j) => { let x = o.centre ? W / 2 - c.measureText(l.join(' ')).width / 2 : x0; l.forEach(m => { const q = o.quand ? o.quand(i) : (o.t0 || 0) + i * .07, k = pose(t - q), w = c.measureText(m + ' ').width;
    if (t > q) { c.save(); c.globalAlpha *= Math.min(1, (t - q) / .16); c.translate(x, y0 + j * f * 1.08 + (1 - k) * f * .9); c.rotate((1 - k) * .1); c.fillStyle = o.fin && i >= n - o.fin ? o.fort : o.col; c.fillText(m, 0, 0); c.restore(); } x += w; i++; }); });
  c.restore(); return y0 + (L.length - 1) * f * 1.08 + f * .25;
}
const boite = (c, x, y, w, h, r, col, ombre) => { c.save(); if (ombre) { c.shadowColor = 'rgba(16,14,40,.24)'; c.shadowBlur = 44; c.shadowOffsetY = 20; } c.fillStyle = col; rr(c, x, y, w, h, r); c.fill(); c.restore(); };
/* la page du client : son nom, sa phrase, ses couleurs. clic = instant où le bouton s'enfonce */
function page(c, b, x, y, w, h, t, clic) {
  boite(c, x, y, w, h, 26, '#fff', 1); c.save(); rr(c, x, y, w, h, 26); c.clip(); c.textBaseline = 'alphabetic';
  c.fillStyle = '#F1F1F6'; c.fillRect(x, y, w, 42); [0, 1, 2].forEach(i => { c.fillStyle = '#D0D0DB'; c.beginPath(); c.arc(x + 24 + i * 17, y + 21, 5, 0, 7); c.fill(); });
  c.fillStyle = '#6A6A74'; c.font = `600 14px ${POLICE}`; c.textAlign = 'center'; c.fillText(b.url.length > 34 ? b.url.slice(0, 33) + '…' : b.url, x + w / 2 + 20, y + 26); c.textAlign = 'left';
  const hh = h * .62; c.fillStyle = b.c1; c.fillRect(x, y + 42, w, hh); c.fillStyle = mel(b.c1, .12, isDark(b.c1) ? 255 : 0); c.beginPath(); c.arc(x + w * .92, y + 42 + hh * .75, hh * .62, 0, 7); c.fill();
  const e = sur(b.c1); const lg = photo(b.logo); if (lg) { boite(c, x + 22, y + 64, 32, 32, 9, '#fff'); remplir(c, lg, x + 24, y + 66, 28, 28, 7, 1); } else { c.fillStyle = b.c2; c.beginPath(); c.arc(x + 38, y + 80, 11, 0, 7); c.fill(); } c.fillStyle = e; c.font = `700 20px ${POLICE}`; c.fillText(b.name, x + 58, y + 87);
  const [f, L] = ajuster(c, cap(b.titre || b.what), 38, w - 60, hh - 170); c.save(); c.letterSpacing = -f * .03 + 'px'; c.font = `800 ${f}px ${POLICE}`; L.forEach((l, i) => c.fillText(l.join(' '), x + 28, y + 140 + i * f * 1.1)); c.restore();
  const by = y + hh - 34, k = clic && t > clic ? 1 - .08 * Math.max(0, 1 - (t - clic) / .25) : 1; c.save(); c.translate(x + 28 + 85, by + 25); c.scale(k, k); boite(c, -85, -25, 170, 50, 14, b.c2); c.fillStyle = sur(b.c2); c.font = `700 18px ${POLICE}`; c.textAlign = 'center'; c.fillText(b.bouton && c.measureText(b.bouton).width < 156 ? b.bouton : parler(b, 'Essaie'), 0, 6); c.restore();
  const ph3 = (b.photos || []).slice(0, 4).map(u => photo(u)).filter(Boolean).slice(0, 3);
  const py = y + 42 + hh + 18, pw = (w - 56 - 24) / 3, ph = h - hh - 42 - 36; if (ph3.length) { const lw = (w - 56 - 12 * (ph3.length - 1)) / ph3.length; ph3.forEach((im, i) => remplir(c, im, x + 28 + i * (lw + 12), py, lw, ph, 14)); } else [0, 1, 2].forEach(i => { boite(c, x + 28 + i * (pw + 12), py, pw, ph, 14, '#F2F2F7'); boite(c, x + 42 + i * (pw + 12), py + 14, 26, 26, 8, i === 1 ? b.c1 : b.c2); boite(c, x + 42 + i * (pw + 12), py + ph - 26, pw - 44, 8, 4, '#D3D3DE'); });
  c.restore(); return [x + 28 + 96, by + 30];
}
function souris(c, t, t0, de0, vers) { const k = ease((t - t0) / .8); if (t < t0) return; const x = de0[0] + (vers[0] - de0[0]) * k, y = de0[1] + (vers[1] - de0[1]) * k - Math.sin(k * Math.PI) * 40, a = (t - t0 - .85) / .5; if (a > 0 && a < 1) { c.save(); c.globalAlpha *= 1 - a; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 8 + a * 46, 0, 7); c.stroke(); c.restore(); } c.save(); c.translate(x, y); c.scale(1.5, 1.5); c.fillStyle = '#16161A'; c.strokeStyle = '#fff'; c.lineWidth = 2; c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 24); c.lineTo(6, 18.5); c.lineTo(10.5, 28); c.lineTo(15, 26); c.lineTo(10.5, 17); c.lineTo(18, 17); c.closePath(); c.fill(); c.stroke(); c.restore(); }
const coche = (c, x, y, r, col, enc, k) => { if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = col; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.strokeStyle = enc; c.lineWidth = r * .24; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-r * .42, r * .03); c.lineTo(-r * .1, r * .34); c.lineTo(r * .45, -r * .3); c.stroke(); c.restore(); };
/* les scènes d'une vidéo : [début, couleur de fond, dessin(t depuis le début de la scène)] */
function scenes(v) {
  const b = v.brand, D = v.dur, st = v.style, ws = v.voiceTimes?.length ? v.voiceTimes : words(v.script, D), clair = mel(b.c1, .93), encre = '#1D1D1F', fort = isDark(b.c1) ? b.c1 : encre, nh = mots(v.hook).length;
  const fin = D - 2.6, A = Math.min(Math.max((ws[nh] || { t: 2.4 }).t, 1.7), D * .36), reste = fin - A;
  const mot = (re, sec) => { const w = ws.find(x => x.t >= A - .05 && re.test(x.w)); return w && w.t < fin - 1 ? w.t : sec; };
  const accroche = (fond, col, acc, decor) => [0, fond, (c, t) => { decor && decor(c, t); poserTexte(c, t, v.hook, { f: 92, h: 470, y: 400, milieu: 1, col, fort: acc, fin: 2, quand: i => Math.max(0, (ws[i] ? ws[i].t : i * .2) - .25) }); }];
  const site = (d, fond, haut) => [d, fond, (c, t) => { const e = fond === clair ? encre : sur(fond), k = pose(t - .1, .8), f = Math.sin(t * 1.3) * 5, z = 1 + Math.max(0, t - 1.6) * .012; if (haut) poserTexte(c, t, haut, { f: 60, h: 140, y: 78, col: e, fort: e, t0: .15 }); c.save(); c.translate(W / 2, 478 + (1 - k) * 620 + f); c.rotate((1 - k) * -.16); c.scale(z, z); const p = page(c, b, -226, -230, 452, 470, t, 2.15); souris(c, t, 1.3, [230, 330], p); c.restore(); }];
  const S = [];
  if (st === 'demo') { S.push(accroche(b.c1, sur(b.c1), sur(b.c1))); const m = A + reste * .5; S.push(site(A, clair, b.name)); if (b.lu) { if ((b.args || []).length > 1) S.push([m, b.c2, (c, t) => { const e = sur(b.c2); poserTexte(c, t, 'Au programme', { f: 76, h: 180, y: 150, col: e, t0: .1 }); b.args.forEach((a, i) => { const k = pose(t - .3 - i * .3, .7); c.save(); c.translate((1 - k) * (i ? -560 : 560), 0); boite(c, 44, 350 + i * 116, W - 88, 92, 22, '#fff', 1); const [f, L] = ajuster(c, cap(a), 30, W - 210, 74, 700); c.fillStyle = encre; c.font = `700 ${f}px ${POLICE}`; c.textBaseline = 'alphabetic'; L.forEach((l, j) => c.fillText(l.join(' '), 72, 396 + i * 116 + f * .35 + (j - (L.length - 1) / 2) * f * 1.1)); coche(c, W - 92, 396 + i * 116, 20, fort, '#fff', pose(t - .8 - i * .3)); c.restore(); }); }]); } else S.push([m, b.c2, (c, t) => { const e = sur(b.c2); poserTexte(c, t, 'Deux infos,', { f: 76, h: 90, y: 150, col: e, t0: .1 }); poserTexte(c, t, 'et c’est prêt.', { f: 76, h: 90, y: 236, col: e, t0: 1.7 }); [0, 1].forEach(i => { const k = pose(t - .3 - i * .22, .7); c.save(); c.translate((1 - k) * (i ? -560 : 560), 0); boite(c, 44, 390 + i * 116, W - 88, 92, 22, '#fff', 1); const l = Math.min(1, Math.max(0, (t - .8 - i * .5) / .5)); boite(c, 74, 426 + i * 116, 300 * l + 1, 20, 10, fort === encre ? '#8C8C98' : mel(b.c1, .25)); coche(c, W - 92, 436 + i * 116, 20, fort, '#fff', pose(t - 1.35 - i * .5)); c.restore(); }); }]); }
  if (st === 'pb') { S.push(accroche(fort === encre ? '#2F2D86' : b.c1, '#fff', isDark(b.c2) ? '#fff' : b.c2)); const m = mot(new RegExp('^' + b.name.split(' ')[0].replace(/[^\wÀ-ÿ]/g, '.')), A + reste * .42); if (m > A + 1.2) S.push([A, '#E9E9EF', (c, t) => { poserTexte(c, t, cap(b.pb), { f: 74, h: 260, y: 120, col: encre, t0: .1 }); for (let i = 0; i < 7; i++) { const k = pose(t - .35 - i * .16, .5), y = 668 - i * 36; if (t > .35 + i * .16) { c.save(); c.translate(W / 2 + [0, 26, -20, 14, -30, 18, -8][i], y - (1 - k) * 560); c.rotate([.02, -.05, .06, -.03, .05, -.06, .03][i]); boite(c, -170, -42, 340, 84, 16, '#fff', 1); boite(c, -146, -20, 40, 40, 10, '#D9D9E2'); boite(c, -88, -16, 190 - (i % 3) * 34, 12, 6, '#C9C9D4'); boite(c, -88, 8, 120 + (i % 2) * 40, 10, 5, '#DEDEE6'); c.restore(); } } }]); S.push(site(m > A + 1.2 ? m : A, b.c1, `Avec ${b.name}`)); }
  if (st === 'aa') { S.push(accroche(clair, encre, fort)); const m = mot(/^Après/, A + reste * .45); S.push([A, '#DADAE2', (c, t) => { poserTexte(c, t, 'Avant', { f: 128, h: 150, y: 120, col: encre }); poserTexte(c, t, cap(b.pb), { f: 66, h: 250, y: 300, col: '#5C5C68', t0: .35 }); const k = pose(t - .5); c.save(); c.translate(W / 2, 642); c.scale(k, k); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 74, 0, 7); c.fill(); c.strokeStyle = encre; c.lineWidth = 9; c.lineCap = 'round'; [[t * 5, 48], [t * .8, 32]].forEach(([a, l]) => { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(a) * l, -Math.cos(a) * l); c.stroke(); }); c.restore(); }]); S.push(site(m, b.c1, 'Après')); }
  if (st === 'r3') { S.push(accroche(b.c1, sur(b.c1), sur(b.c1))); const T = [mot(/^Un$/, A), mot(/^Deux$/, A + reste * .25), mot(/^Trois$/, A + reste * .5)], X = (b.args || []).length > 2 ? b.args.map(cap) : ['C’est simple', 'C’est rapide', `Fait pour les ${b.who}`], C = [clair, b.c2, clair]; T.forEach((q, i) => S.push([i ? q : A, C[i], (c, t) => { const e = C[i] === clair ? encre : sur(C[i]), k = pose(t, .7); c.save(); c.translate(W / 2, 330); c.rotate((1 - k) * -.5); c.scale(k, k); c.fillStyle = C[i] === clair ? fort : e; c.font = `800 430px ${POLICE}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(i + 1, 0, 150); c.restore(); poserTexte(c, t, X[i], { f: 80, h: 190, y: 540, col: e, t0: .25 }); }])); const m = T[2] + Math.max(1.5, (fin - T[2]) * .45); if (fin - m > 1.6) S.push(site(m, b.c1, b.name)); }
  if (st === 'qr') { S.push(accroche(clair, encre, fort)); const m = mot(/^Non/, A + reste * .3), n = m + 1.3; const bulle = (c, t, txt, x, y, w, col, enc, droite) => { const k = pose(t, .5); if (t <= 0) return; c.save(); c.translate(droite ? x + w : x, y + 110); c.scale(k, k); boite(c, droite ? -w : 0, -110, w, 110, 34, col, 1); c.fillStyle = enc; c.font = `800 42px ${POLICE}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(txt, droite ? -w / 2 : w / 2, -40); c.restore(); }; S.push([A, mel(b.c1, .8), (c, t) => { bulle(c, t - .1, 'C’est compliqué ?', 44, 270, 410, '#fff', encre, 0); const q = m - A; if (t < q) [0, 1, 2].forEach(i => { const a = pose(t - .5); c.fillStyle = fort; c.globalAlpha = Math.min(1, Math.max(0, a)); c.beginPath(); c.arc(W - 150 + i * 32, 470 + Math.sin(t * 7 - i) * 7, 9, 0, 7); c.fill(); c.globalAlpha = 1; }); bulle(c, t - q, 'Non.', W - 234, 420, 190, b.c1, sur(b.c1), 1); }]); S.push(site(n, b.c2, b.name)); }
  if (st === 'new') { S.push(accroche(b.c2, sur(b.c2), sur(b.c2))); const m = A + Math.min(2.4, reste * .45); S.push([A, b.c1, (c, t) => { const e = sur(b.c1), k = pose(t - .05, .6); c.save(); c.translate(W / 2, 300); c.rotate(-.07 * k + (1 - k)); c.scale(k, k); boite(c, -190, -56, 380, 112, 56, b.c2); c.fillStyle = sur(b.c2); c.font = `800 62px ${POLICE}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText('Nouveau', 0, 21); c.restore(); poserTexte(c, t, b.name, { f: 120, h: 300, y: 520, milieu: 1, centre: 1, col: e, t0: .35 }); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, d = 210 + 170 * ease((t - .2) / .7), q = 1 - (t - .2) / 1.1; if (t > .2 && q > 0 && Math.sin(a) < .5) { c.save(); c.globalAlpha = q; c.translate(W / 2 + Math.cos(a) * d, 300 + Math.sin(a) * d * .8); c.rotate(a + t * 3); boite(c, -9, -9, 18, 18, 5, i % 2 ? b.c2 : e); c.restore(); } } }]); S.push(site(m, clair, parler(b, 'Regarde ça'))); }
  /* la page ne reste pas trop longtemps : ce que vend le client reprend tout l'écran */
  { const [d, fond] = S[S.length - 1], q = fin - d; if (q > 5) { const g = fond === b.c2 ? clair : b.c2, e = g === clair ? encre : sur(g); S.push([d + Math.max(3.4, q * .56), g, (c, t) => { const z = 1 + t * .012; c.save(); c.translate(W / 2, 400); c.scale(z, z); c.translate(-W / 2, -400); poserTexte(c, t, cap(b.what) + '.', { f: 96, h: 520, y: 400, milieu: 1, col: e, fort: e, t0: .12 }); c.restore(); }]); } }
  S.push([fin, b.c1, (c, t) => { const e = sur(b.c1), k = pose(t - .1, .7); c.save(); c.translate(W / 2, 270); c.scale(k, k); boite(c, -56, -56, 112, 112, 32, b.c2); c.fillStyle = sur(b.c2); c.font = `800 68px ${POLICE}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(cap(b.name)[0], 0, 24); c.restore(); const y = poserTexte(c, t, b.name, { f: 96, h: 220, y: 450, milieu: 1, centre: 1, col: e, t0: .25 }); c.save(); c.globalAlpha = Math.min(1, Math.max(0, (t - .6) / .3)); c.fillStyle = e; c.font = `600 25px ${POLICE}`; c.font = `600 ${Math.min(25, 25 * (W - 90) / c.measureText(b.url).width)}px ${POLICE}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(b.url, W / 2, y + 34); c.restore(); const q = pose(t - .8, .5); if (t > .8) { c.save(); c.translate(W / 2, y + 128); c.scale(q, q); boite(c, -140, -39, 280, 78, 39, b.c2); c.fillStyle = sur(b.c2); c.font = `800 30px ${POLICE}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText('Lien en bio', 0, 10); c.restore(); } }]);
  S.mots = ws; return S;
}
/* l'instant à montrer quand la vidéo est à l'arrêt : l'accroche entière, ou l'image propre au style */
const MEMO = new WeakMap(), montage = v => { if (!MEMO.has(v)) MEMO.set(v, scenes(v)); return MEMO.get(v); }; /* gardé à part : une vidéo enregistrée ne contient que ses mots et ses couleurs */
const affiche = (v, style) => {
  if (estFilm(v)) { const F = filmPret(v); return F ? F.affiche : 0; }
  if(styleMouvia(v)) return v.dur*(style && v.style==='deck' ? .42 : .15);
  const S = montage(v); return style ? Math.min(S[1][0] + (v.style === 'qr' ? 2.4 : 1.9), S[2][0] - .02) : S[1][0] - .02; };
/* les modèles dessinent en taille réelle : on passe par une toile à part, puis on réduit */
let toileFilm;
function dessinerFilm(c, F, t) { toileFilm ||= document.createElement('canvas'); if (toileFilm.width !== F.W) { toileFilm.width = F.W; toileFilm.height = F.H; } F.peindre(toileFilm.getContext('2d'), t); c.drawImage(toileFilm, 0, 0, F.W / 2, F.H / 2); }
function draw(c, v, t) {
  if (estFilm(v)) { const F = filmPret(v); c.save(); if (F) dessinerFilm(c, F, t); else { c.fillStyle = '#F4F3F8'; c.fillRect(0, 0, 960, 960); const im = v.vue && vue(v.vue); if (im) c.drawImage(im, 0, 0, v.format === 'paysage' ? 960 : 540, v.format === 'paysage' ? 540 : 960); } c.restore(); return; }
  if(styleMouvia(v)){
    const brand={...v.brand};
    const originalScript=makeScript(brand,v.hook,v.style,v.motionDuration||v.dur);
    if(v.script && v.script!==originalScript) brand.what=v.script.slice(0,110);
    MouviaMotion.draw(c,{...v,brand},t,(brand.photos||[]).slice(0,4).map(u=>photo(u)).find(Boolean));
    const line=v.voiceTimes;
    if(line?.length && t>=line[0].t && t<line[line.length-1].t+.9){
      let j=line.length-1;while(j>0 && line[j].t>t)j--;
      const text=line.slice(j-j%3,j-j%3+3).map(w=>w.w).join(' ');
      c.save();c.font='bold 21px system-ui';c.textAlign='center';c.textBaseline='middle';
      const w=Math.min(440,c.measureText(text).width+36);
      boite(c,270-w/2,792,w,42,18,'#0c1017');c.fillStyle='#fff';c.fillText(text,270,813,w-20);c.restore();
    }
    return;
  }
  const S = montage(v); let i = S.length - 1; while (i && t < S[i][0]) i--;
  const peindre = (j, tt) => { c.fillStyle = S[j][1]; c.fillRect(0, 0, W, H); S[j][2](c, tt); };
  c.save(); c.textAlign = 'left'; c.globalAlpha = 1;
  const p = (t - S[i][0]) / .5;
  if (i && p < 1) { const q = p < 0 ? 0 : p * p * (3 - 2 * p), ox = i % 2 ? W * .86 : W * .14, oy = i % 2 ? H * .8 : H * .2; c.save(); c.translate(0, -60 * q); peindre(i - 1, t - S[i - 1][0]); c.restore(); if (q) { c.fillStyle = S[i - 1][1]; } c.save(); c.beginPath(); c.arc(ox, oy, q * 1240, 0, 7); c.clip(); peindre(i, t - S[i][0]); c.restore(); }
  else peindre(i, t - S[i][0]);
  /* les mots de la voix, trois par trois, au-dessus des boutons de TikTok */
  const ws = S.mots; let k = ws.length - 1; while (k > 0 && t < ws[k].t) k--;
  if (i && i < S.length - 1 && ws[k] && t >= S[1][0] && (k < ws.length - 1 || t < ws[k].t + .9)) { const nh = mots(v.hook).length, g = k < nh ? Math.floor(k / 3) * 3 : nh + Math.floor((k - nh) / 3) * 3, grp = ws.slice(g, k < nh ? Math.min(nh, g + 3) : g + 3), f = 34; c.font = `800 ${f}px ${POLICE}`; c.textBaseline = 'alphabetic'; const l = grp.map(x => c.measureText(x.w).width), e = 11, tot = l.reduce((a, x) => a + x, 0) + e * (grp.length - 1), z = Math.min(1, (W - 90) / tot); c.save(); c.translate(W / 2, 792); c.scale(z, z); boite(c, -tot / 2 - 24, -40, tot + 48, 62, 20, '#17171C'); let x = -tot / 2; grp.forEach((m, j) => { c.globalAlpha = g + j <= k ? 1 : .42; c.fillStyle = g + j === k && !isDark(v.brand.c2) ? v.brand.c2 : '#fff'; c.fillText(m.w, x, 3); x += l[j] + e; }); c.restore(); }
  c.restore(); c.textBaseline = 'alphabetic';
}
/* petite image d'une vidéo, dessinée avec les mots et les couleurs du client */
const vignette = (cv, v, style) => { const c = cv.getContext('2d'); c.setTransform(cv.width / W, 0, 0, cv.width / W, 0, 0); if (estFilm(v)) { const im = vue(vueDe(v), () => cv.isConnected && vignette(cv, v, style)); c.fillStyle = '#F4F3F8'; c.fillRect(0, 0, W, H); if (im) c.drawImage(im, 0, 0, W, H); return; } draw(c, v, affiche(v, style)); };
const film = (b, style, hook, dur = 20) => { const v = { brand: b, style, hook, dur, script: makeScript(b, hook, style, dur) }; if (estFilm(v)) { v.format = 'portrait'; v.script = MVF.dire(lignesFilm(v)); } return v; };
/* la case de la vidéo prend la forme du film */
const caler = (cv, v) => { const large = v.format === 'paysage', w = large ? 960 : 540, h = large ? 540 : 960; if (cv.width !== w) { cv.width = w; cv.height = h; } cv.classList.toggle('large', large); cv.parentElement.classList.toggle('large', large); };
class Player {
  constructor(cv){this.c=cv.getContext('2d');this.v=null;this.t=0;this.on=false;this.version=0}
  load(v){this.stop();this.v=v;this.fresh=true;caler(this.c.canvas,v);this.t=affiche(v);draw(this.c,v,this.t);if(estFilm(v)){
    const voir=()=>{if(this.v===v&&!this.on){const F=filmPret(v);if(F)v.dur=Math.round(F.dur*10)/10;this.t=affiche(v);draw(this.c,v,this.t)}};
    if(v.vue){vue(v.vue,voir);voir();return} /* vidéo déjà faite : son image suffit, le film se prépare au moment de la lire */
    voir();if(v.style==='ciel')leFilm(v).p.then(voir);else leFilm(v,true).p.then(()=>{voir();return leFilm(v).p}).then(voir)}}
  async play(){
    if(!this.v||this.on||exporting)return;
    const v=this.v,seq=++this.version;
    if(speaking&&speaking!==this)speaking.stop();
    this.on=true;
    if(this.t>=v.dur||this.fresh)this.t=0;
    this.fresh=false;
    if(estFilm(v)){
      speaking=this;
      try{
        const x=leFilm(v),ac=audioEngine();await ac.resume();const F=await x.p;if(!F)throw Error('format');v.dur=Math.round(F.dur*10)/10;const sound=await sonFilm(x,v);
        if(seq!==this.version)return;
        this.src=ac.createBufferSource();this.src.buffer=sound;this.src.connect(ac.destination);this.src.start(0,Math.min(this.t,sound.duration-.05));
      }catch(e){this.stop();toast(voiceErrors[e.message]||voiceErrors.format);return}
    }else if(v.narration){
      speaking=this;
      try{
        const ac=audioEngine();await ac.resume();const sound=await loadSound(v);
        if(seq!==this.version)return;
        if(this.t<sound.duration+.12){this.src=ac.createBufferSource();this.src.buffer=sound;this.src.connect(ac.destination);this.src.start(ac.currentTime+Math.max(0,.12-this.t),Math.max(0,this.t-.12))}
      }catch{this.stop();toast(voiceErrors.missing);return}
    }
    let last=performance.now();
    const f=now=>{if(seq!==this.version||!this.on)return;this.t+=(now-last)/1000;last=now;
      draw(this.c,v,Math.min(v.dur-.01,this.t));if(this.t>=v.dur){this.stop();return}this.raf=requestAnimationFrame(f)};
    this.raf=requestAnimationFrame(f)
  }
  stop(){this.version++;this.on=false;cancelAnimationFrame(this.raf);try{this.src?.stop()}catch{}this.src?.disconnect();this.src=null;if(speaking===this)speaking=null}
  toggle(){this.on?this.stop():this.play()}
}
const main = new Player($('#cv'));
window.addEventListener('hashchange',()=>speaking?.stop());
/* ---------- export vidéo réel (enregistrement du rendu, 1080 × 1920) ---------- */
/* Le son reste associé au film dans ce navigateur. Un téléchargement ne fait aucun appel de synthèse. */
let rendering=false, exporting=false, soundContext, speaking;
const voicesInMemory=new WeakMap();
function audioEngine(){
  if(!soundContext || soundContext.state==='closed') soundContext=new (window.AudioContext||window.webkitAudioContext)();
  return soundContext;
}
async function voiceFile(id, mode='get', data){
  return new Promise((ok,no)=>{
    const req=indexedDB.open('mouvia-media',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('mp3');
    req.onerror=req.onblocked=()=>no(Error('storage'));
    req.onsuccess=()=>{
      const store=req.result, tx=store.transaction('mp3',mode==='get'?'readonly':'readwrite'), media=tx.objectStore('mp3');
      const request=mode==='put'?media.put(data,id):mode==='del'?media.delete(id):media.get(id);
      tx.oncomplete=()=>{store.close();ok(request.result)};
      tx.onabort=()=>{store.close();no(Error('storage'))};
    };
  });
}
async function loadSound(v){
  if(!v.narration)return null;
  let sound=voicesInMemory.get(v);
  if(!sound){
    const raw=await voiceFile(v.narration);
    if(!raw)throw Error('missing');
    sound=await audioEngine().decodeAudioData(raw);
    voicesInMemory.set(v,sound);
  }
  return sound;
}
const voiceErrors={
  credits:'Crédits de voix du studio épuisés. Contacte le support.',
  limite:'Limite mensuelle de voix atteinte. Tes vidéos restent téléchargeables.',
  fermee:'Voix temporairement indisponible. Réessaie plus tard.',
  texte:'Écris un texte de 2 à 600 caractères.',lignes:'Garde le même nombre de lignes : une phrase par ligne, dans le même ordre.',lent:'Ton appareil est trop lent pour cette vidéo. Ouvre Mouvia sur un ordinateur avec Chrome : aucun crédit en plus.',
  session:'Reconnecte-toi pour générer ta voix.',jeton:'Reconnecte-toi pour générer ta voix.',
  acces:'Abonnement inactif. Vérifie ton accès.',
  voix:'Sélectionne une voix disponible.',elevenlabs:'La synthèse vocale a échoué. Vérifie ton texte.',
  missing:'Voix absente sur cet appareil. Ouvre la vidéo dans le navigateur de création.',
  storage:'Stockage local indisponible. Vérifie l’espace libre.',
  hidden:'Garde cet onglet ouvert au premier plan. Relance le téléchargement sans dépenser de crédit.',
  format:'Ce navigateur ne prend pas en charge cet export. Essaie Chrome à jour.',
  silent:'Aucune voix audible. La vidéo n’a pas été exportée.',
  timeout:'Réponse trop longue. Vérifie tes crédits avant de réessayer.'
};
async function synthesize(v,owner){
  const c=await loadSb();
  if(!c||db.session!==owner)throw Error('session');
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),60000);
  try{
    const session=(await c.auth.getSession()).data.session;
    if(!session || session.user.email?.toLowerCase()!==owner)throw Error('session');
    const res=await fetch(CFG.supabaseUrl+'/functions/v1/mouvia-voix',{
      method:'POST',signal:controller.signal,
      headers:{'Content-Type':'application/json',apikey:CFG.supabaseAnonKey,Authorization:'Bearer '+session.access_token},
      body:JSON.stringify({texte:v.script,voix:v.voice})
    });
    const data=await res.json();
    if(!res.ok)throw Error(data?.erreur || 'serveur');
    if(!data?.audio || data.type!=='audio/mpeg')throw Error(data?.erreur||'serveur');
    const buf=Uint8Array.from(atob(data.audio),x=>x.charCodeAt(0)).buffer;
    const voice=await audioEngine().decodeAudioData(buf.slice(0));
    if(!Number.isFinite(voice.duration)||voice.duration<.15||!voice.getChannelData(0).some(x=>Math.abs(x)>.002))throw Error('silent');
    if(db.session!==owner)throw Error('session');
    if(Number.isFinite(data.reste)&&sesVoix(me()))me().voix.reste=data.reste;
    v.narration=crypto.randomUUID();
    if(estFilm(v))v.mots=(Array.isArray(data.mots)?data.mots:[]).map(m=>({w:m.m,t:m.d,f:m.f}));
    else v.motionDuration=v.dur;
    /* la fin du film suit la fin de la voix : jamais plus de trois secondes sans rien dire */
    v.dur=Math.min(Math.max(v.dur,Math.ceil(voice.duration+.5)),Math.ceil(voice.duration+2.5));
    v.voiceTimes=Array.isArray(data.mots)?data.mots.filter(m=>typeof m.m==='string'&&Number.isFinite(m.d)&&m.d>=0&&m.d<=voice.duration).map(m=>({w:m.m,t:m.d+.12})):[];
    voicesInMemory.set(v,voice);
    try{await voiceFile(v.narration,'put',buf);return true}catch{return false}
  }finally{clearTimeout(timer)}
}
function videoType(sound){
  if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)return '';
  return (sound?['video/mp4;codecs=avc1.42001f,mp4a.40.2','video/mp4;codecs=avc1,mp4a.40.2','video/webm;codecs=vp8,opus']:['video/mp4;codecs=avc1','video/webm;codecs=vp8']).find(t=>MediaRecorder.isTypeSupported(t))||'';
}
/* chaque film est fabriqué image par image : aucune image sautée, même sur un appareil lent, et l'onglet peut passer derrière */
async function exporterFilm(v,btn){
  if(!await verifierAcces()||!me()?.videos.includes(v))throw Error('session');
  main.stop();speaking?.stop();
  let F,son,ips=60;
  if(estFilm(v)){const x=leFilm(v);F=await x.p;if(!F)throw Error('format');if(!await MVE.possible(F))return false;son=await sonFilm(x,v)}
  else{
    await photosPretes(v.brand);ips=30;
    F={W:W*2,H:H*2,dur:v.dur,peindre:(c,t)=>{c.setTransform(2,0,0,2,0,0);draw(c,v,Math.min(v.dur-.01,t))}};
    if(!await MVE.possible(F))return false;
    const voix=await loadSound(v);son=voix&&await MVE.seule(voix,v.dur,.12);
  }
  toast('Fabrication de ta vidéo, image par image.');
  const blob=await MVE.fabriquer(F,son,{ips,flou:ips===30?1:undefined,avance:k=>{btn.textContent='Fabrication · '+Math.min(99,Math.floor(k*100))+' %'},arret:()=>!db.session});
  if(blob.size<1000)throw Error('format');
  telecharger(blob,v,'.mp4');toast('Ta vidéo est téléchargée.');noter('etape','video_faite');return true;
}
function telecharger(blob,v,ext){
  const link=document.createElement('a');link.href=URL.createObjectURL(blob);
  link.download='mouvia-'+(v.brand.name||'video').toLowerCase().replace(/[^a-z0-9]+/g,'-')+(v.format==='paysage'?'-paysage':'')+'-'+v.id+ext;
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000);
}
async function exportVideo(v){
  if(!v||exporting||rendering)return;
  exporting=true;
  let stream,rec,src,ad,cv;
  const btn=$('#dl'), label=btn.textContent;
  btn.disabled=true;
  try{
    if(await exporterFilm(v,btn))return;
    const type=videoType(!!v.narration);
    if(!type)throw Error('format');
    if(v.narration)await audioEngine().resume();
    if(!await verifierAcces()||!me()?.videos.includes(v))throw Error('session');
    main.stop();speaking?.stop();
    await photosPretes(v.brand);
    const sound=estFilm(v)?await sonFilm(leFilm(v),v):await loadSound(v);
    cv=document.createElement('canvas');cv.width=(v.format==='paysage'?H:W)*2;cv.height=(v.format==='paysage'?W:H)*2;
    const ctx=cv.getContext('2d');ctx.scale(2,2);draw(ctx,v,0);
    stream=cv.captureStream(30);
    if(sound){
      const ac=audioEngine();
      ad=ac.createMediaStreamDestination();stream.addTrack(ad.stream.getAudioTracks()[0]);
      src=ac.createBufferSource();src.buffer=sound;src.connect(ad);
      if(ac.state!=='running'||stream.getAudioTracks().length!==1)throw Error('silent');
    }
    rec=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:8000000,audioBitsPerSecond:128000});
    let images=0;const chunks=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
    toast('Préparation de la vidéo. Garde cet onglet visible.');
    await new Promise((ok,no)=>{
      let raf,start,ended=false;images=0;
      const timer=setTimeout(()=>finish('timeout'),(v.dur+12)*1000);
      function visibility(){if(document.hidden)finish('hidden')}
      function finish(error){
        if(ended)return;ended=true;cancelAnimationFrame(raf);clearTimeout(timer);document.removeEventListener('visibilitychange',visibility);
        if(error){no(Error(error));return}
        rec.onstop=ok;rec.stop();
      }
      function paint(){
        if(ended)return;
        try{
          const t=(performance.now()-start)/1000;
          if(sound&&audioEngine().state!=='running')return finish('silent');
          draw(ctx,v,Math.min(v.dur-.01,t));images++;btn.textContent='Export · '+Math.min(100,Math.floor(t/v.dur*100))+' %';
          if(t>=v.dur+.15)return finish();
          raf=requestAnimationFrame(paint);
        }catch{finish('format')}
      }
      document.addEventListener('visibilitychange',visibility);
      if(document.hidden)return finish('hidden');
      rec.onerror=()=>finish('format');
      try{rec.start(250);start=performance.now();if(src)src.start(audioEngine().currentTime+(estFilm(v)?0:.12));paint()}catch{finish('format')}
    });
    if(images<v.dur*18)throw Error('lent'); /* film haché : on ne le donne pas */
    const blob=new Blob(chunks,{type:rec.mimeType||type});
    if(blob.size<1000)throw Error('format');
    telecharger(blob,v,type.includes('mp4')?'.mp4':'.webm');
    toast(sound?'Téléchargement lancé avec la voix.':'Ancienne vidéo téléchargée sans voix.');noter('etape','video_faite');
  }catch(e){const msg=voiceErrors[e.message]||'Échec de l’export. Réessaie depuis Mes vidéos.';toast(msg);noter('probleme','video',msg)}
  finally{
    if(rec?.state==='recording')rec.stop();
    try{src?.stop()}catch{}
    src?.disconnect();stream?.getTracks().forEach(x=>x.stop());
    btn.textContent=label;btn.disabled=false;exporting=false;
  }
}
$('#cvPlay').addEventListener('click', () => main.toggle());

/* ---------- session et routage ---------- */
const CFG = window.MOUVIA_CONFIG || {};
const me = () => db.session && db.data[db.session];
const ensureData = (email, brand, origin) => { if (!db.data[email]) db.data[email] = { brand, origin, videos: [], done: {}, kpi: {}, used: {}, carSeed: 0 }; };
/* voix du mois : c'est le serveur qui compte. Sans réponse de lui, on garde le compte de l'appareil. */
const sesVoix = d => d.voix && d.voix.mois === monthKey() ? d.voix : null, maxi = d => sesVoix(d) ? d.voix.max : QUOTA;
const usedNow = d => sesVoix(d) ? d.voix.max - d.voix.reste : d.used[monthKey()] || 0;
async function compterVoix() { const d = me(); if (!d) return; const j = await appeler('mouvia-voix', { action: 'etat' }); if (!Number.isFinite(j.max) || me() !== d) return; const avant = JSON.stringify(sesVoix(d)); d.voix = { mois: monthKey(), max: j.max, reste: j.reste }; save(); if (JSON.stringify(d.voix) !== avant) { quota(); if (location.hash === '#espace-compte') renderCompte(); if (/^#espace(-creer)?$/.test(location.hash) && !rendering) boutonGen(); } }
/* appel d'une fonction du serveur avec la session du client */
async function appeler(nom, corps) {
  const c = await loadSb(); if (!c) return { erreur: 'reseau' };
  try { const tk = (await c.auth.getSession()).data.session?.access_token || ''; return await (await fetch(CFG.supabaseUrl + '/functions/v1/' + nom, { method: 'POST', headers: { apikey: CFG.supabaseAnonKey, Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json' }, body: JSON.stringify(corps) })).json(); } catch (e) { return { erreur: 'reseau' }; }
}
if (!db.accounts[DEMO]) { db.accounts[DEMO] = { pass: 'demo', origin: 'trendsaas' }; }
ensureData(DEMO, { ...DEMO_BRAND }, 'trendsaas');
save();
const login = email => { db.session = email; save(); location.hash = me().admin ? 'espace-admin' : 'espace-creer'; };
/* statut admin donné par le serveur ; ses propres visites ne sont pas comptées */
const poserAdmin = (d, oui) => { const avant = !!d.admin; d.admin = !!oui; if (oui) try { localStorage.setItem('mouvia.mesure.exclu', '1'); } catch (e) {} return avant !== d.admin; };

const SHORT = { creer: 'Créer', plan: 'Plan', videos: 'Vidéos', carrousels: 'Posts', marque: 'Marque', compte: 'Compte', admin: 'Admin' };
const PANES = [['creer', 'Créer une vidéo', IC.video], ['plan', 'Mon plan', IC.cal], ['videos', 'Mes vidéos', '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>'], ['carrousels', 'Mes carrousels', IC.grid], ['marque', 'Ma marque', '<circle cx="12" cy="12" r="8.5"/><circle cx="9" cy="10" r="1.3"/><circle cx="14.5" cy="9" r="1.3"/><circle cx="15.5" cy="14" r="1.3"/>'], ['compte', 'Mon compte', '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.4-3.6 4.2-5.4 7.5-5.4s6.1 1.8 7.5 5.4"/>']];
/* retour de Google : la session arrive dans l'adresse, puis Supabase vide l'adresse. Pendant ce temps on montre « Connexion en cours », jamais l'accueil. */
/* lien reçu par e-mail : le jeton quitte l'adresse tout de suite */
let jetonMdp = (location.hash.match(/^#nouveau-mdp-([0-9a-f]{64})$/) || [])[1] || ''; if (/^#nouveau-mdp-/.test(location.hash)) history.replaceState(null, '', '#nouveau-mdp');
let retourGoogle = !!(CFG.ouvert && CFG.supabaseUrl) && /access_token=|code=|error=/.test(location.hash + location.search);
/* l'onglet Admin n'existe que pour le compte admin ; les chiffres, eux, sont protégés par le serveur */
const ADMIN = ['admin', 'Admin', '<path d="M4 20V11M10 20V4M16 20v-7M21 20H3"/>'];
const panes = () => me() && me().admin ? [ADMIN, ...PANES] : PANES;
function route() {
  const h = (location.hash || '#accueil').slice(1);
  if (h === 'paiement') { loadSb().then(async c => { const u = c && (await c.auth.getUser()).data.user; toCheckout(u ? u.email : ''); }); location.hash = 'offre'; return; }
  let view = 'accueil', pane = null;
  if (retourGoogle && (h === 'accueil' || /^(access_token|error)/.test(h))) view = 'retour';
  else if (h.startsWith('nouveau-mdp')) { const q = h.match(/^nouveau-mdp-([0-9a-f]{64})$/); if (q) { jetonMdp = q[1]; history.replaceState(null, '', '#nouveau-mdp'); } view = 'mdp'; }
  else if (h === 'connexion' || h === 'offre' || h === 'bienvenue') view = h;
  else if (h.startsWith('espace')) { if (!me()) { location.hash = 'connexion'; return; } view = 'espace'; pane = h.split('-')[1] || 'creer'; if (!panes().some(p => p[0] === pane)) pane = 'creer'; }
  $$('.view').forEach(v => v.classList.toggle('on', v.id === 'v-' + view));
  main.stop();
  if (view === 'accueil') { const el = h !== 'accueil' && document.getElementById(h); if (el) el.scrollIntoView(); else scrollTo(0, 0); }
  else scrollTo(0, 0);
  if (view === 'espace') { openPane(pane); verifierAcces(); }
  if (view === 'bienvenue') bienvenue();
  if (view === 'mdp') nouveauMdp();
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

/* mot de passe oublié : mail Mouvia, lien vers mouviaa.com (le mail de Supabase est celui de LumiaAI) */
$('#forgot').addEventListener('click', async () => { const m = $('#lgMail').value.trim().toLowerCase(), er = $('#loginErr'), bt = $('#forgot'), inf = $('#lgInfo'); inf.hidden = true;
  if (!/^\S+@\S+\.\S+$/.test(m)) return showErr(er, 'Entre ton e-mail, puis clique sur « Mot de passe oublié ».'); if (!CFG.supabaseUrl || !CFG.ouvert) return soon(er);
  showErr(er, ''); bt.disabled = true; const j = await publique('mouvia-mdp', { action: 'demander', email: m }); bt.disabled = false;
  if (!j.ok) return showErr(er, 'L’envoi n’a pas marché. Réessaie dans un instant.');
  inf.hidden = false; inf.textContent = TS_RE.test(m) ? 'Ton mot de passe TrendSaaS est affiché dans ton espace TrendSaaS, à côté de ton identifiant. On te le rappelle aussi par e-mail.' : `Si un compte Mouvia existe avec ${m}, un e-mail vient de partir. Il arrive en une minute : regarde aussi dans les spams.`; });
const publique = async (nom, corps) => { try { return await (await fetch(CFG.supabaseUrl + '/functions/v1/' + nom, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CFG.supabaseAnonKey }, body: JSON.stringify(corps) })).json(); } catch (e) { return { erreur: 'reseau' }; } };
function nouveauMdp() { showErr($('#nmErr'), jetonMdp ? '' : 'Ce lien n’est plus bon. Demande un nouvel e-mail depuis la page de connexion.'); $('#nmForm').hidden = !jetonMdp; if (jetonMdp) $('#nmPass').focus(); }
$('#nmForm').addEventListener('submit', async e => { e.preventDefault(); const p = $('#nmPass').value, er = $('#nmErr'), bt = $('#nmForm button'); if (p.length < 8) return showErr(er, '8 caractères minimum.');
  showErr(er, ''); bt.disabled = true; const j = await publique('mouvia-mdp', { action: 'changer', jeton: jetonMdp, mdp: p }); bt.disabled = false;
  if (!j.email) { if (j.erreur === 'lien') { jetonMdp = ''; return nouveauMdp(); } return showErr(er, j.erreur === 'mdp' ? 'Choisis un mot de passe de 8 à 72 caractères.' : 'Ça n’a pas marché. Réessaie dans un instant.'); }
  jetonMdp = ''; $('#nmPass').value = ''; db.session = null; save(); const c = await loadSb(), q = c && await c.auth.signInWithPassword({ email: j.email, password: p }), r = !c || q.error ? 'Mot de passe changé. Connecte-toi avec le nouveau.' : await entrer(c, (await c.auth.getUser()).data.user);
  if (r) { $('#lgMail').value = j.email; location.hash = 'connexion'; $('#lgInfo').hidden = false; $('#lgInfo').textContent = r; } else toast('Mot de passe changé. Te revoilà.'); });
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
  if (!db.data[email]) { ensureData(email, newBrand(site), origin); if (cleanUrl(site)) db.data[email].brand.lien = site; } else if (cleanUrl(site) && db.data[email].brand.url === SANS_SITE) { db.session = email; changerSite(site); } db.data[email].vuLe = Date.now(); poserAdmin(db.data[email], admin); login(email);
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
let cur = { style: '', format: 'portrait', hookSet: 0, hook: 0, voice: 'Nicolas', dur: 20, own: '', last: null };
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
  compterVoix(); const d0 = me(); if (lireSiFaut()) { if (p === 'creer') renderCreer(); } else if (!d0.onbSkip && !d0.admin && d0.brand.url === SANS_SITE) openOnb();
}
/* chiffres du site, pour le compte admin seulement (fichier admin.js chargé à la demande) */
async function renderAdmin() {
  if (!window.MouviaAdmin) await new Promise(ok => { const sc = document.createElement('script'); sc.src = 'admin.js?v=2512a'; sc.onload = sc.onerror = ok; document.head.appendChild(sc); });
  if (!window.MouviaAdmin) return toast('L’espace admin n’a pas pu se charger. Recharge la page.');
  window.MouviaAdmin.ouvrir(async corps => { const c = await loadSb(); if (!c) return { erreur: 'reseau' };
    try { const tk = (await c.auth.getSession()).data.session?.access_token || ''; return await (await fetch(CFG.supabaseUrl + '/functions/v1/mouvia-admin', { method: 'POST', headers: { apikey: CFG.supabaseAnonKey, Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json' }, body: JSON.stringify(corps) })).json(); } catch (e) { return { erreur: 'reseau' }; } });
}
function quota() { const d = me(), u = usedNow(d), m = maxi(d); $('#qText').textContent = `${u} / ${m} vidéos ce mois`; $('#mq').textContent = `${Math.max(0, m - u)} crédits`; $('#qBar').style.width = Math.min(100, u / m * 100) + '%'; $('#qOrigin').textContent = d.admin ? 'Compte admin, accès complet' : d.origin === 'trendsaas' ? 'Accès compris avec TrendSaaS' : 'Abonnement 30\u00a0€ par mois'; }
function boutonGen() { const d = me(), left = maxi(d) - usedNow(d); $('#gen').disabled = rendering || left <= 0; $('#gen').textContent = left > 0 ? 'Générer ma vidéo · 1 crédit' : 'Plus de crédit ce mois'; }

const jeux = b => { const A = sesAccroches(b); return A.length > 2 ? [A.map(x => ['Ton site', () => x]), ...HOOKS] : HOOKS; };
function hookList() { const b = B(), J = jeux(b); if (cur.hookSet >= J.length) { cur.hookSet = 0; cur.hook = 0; } return J[cur.hookSet].map(([tag, f]) => ({ tag, text: parler(b, f(b)).replace(/ ([?!:;])/g, '\u00a0$1') })); }
function currentHook() { if (cur.own) return cur.own; const L = hookList(); return (L[cur.hook] || L[cur.hook = 0]).text; }
function draft() { const b = B(); const hook = currentHook(); const v = { brand: { ...b }, style: cur.style, hook, voice: cur.voice, dur: cur.dur, script: makeScript(b, hook, cur.style, cur.dur) }; if (estFilm(v)) { v.format = cur.format; v.script = MVF.dire(lignesFilm(v)); } return v; }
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

/* ---------- lecture du vrai site du client ---------- */
const SANS_SITE = 'mon-site.base44.app';
const SOUCIS = { lien: 'Ce lien ne marche pas. Vérifie l’adresse.', injoignable: 'Ton site ne répond pas. Vérifie qu’il est bien en ligne et public.', limite: 'Trop de lectures aujourd’hui. Réessaie demain.', acces: 'Ton abonnement n’est pas actif.', session: 'Reconnecte-toi.', jeton: 'Reconnecte-toi.' };
let lecture = null; /* { url, p } : une seule lecture à la fois */
const redessiner = () => { const h = location.hash; cur.last = rendering ? cur.last : null; if (rendering || exporting) return; if (/^#espace(-creer)?$/.test(h)) renderCreer(); else if (h === '#espace-plan') renderPlan(); else if (h === '#espace-carrousels') renderCarr(); else if (h === '#espace-marque') renderMarque(); else if (h === '#espace-videos') renderVideos(); };
/* range ce qui a été lu. Ce que le client a écrit lui-même n'est jamais remplacé, sauf s'il le demande (force). */
function rangerSite(b, r, force) {
  const s = r.site, k = r.compris || {}, neuf = newBrand(b.url), a = b.auto || {}, libre = n => force || !b[n] || b[n] === a[n] || (n === 'what' && b.what === b.whatFromTs), auto = {};
  const court = (x, n) => { x = String(x || '').trim(); return x.length <= n ? x : x.slice(0, n + 1).replace(/\s+\S*$/, ''); }, mettre = (n, v, ok) => { if (v && ok) { b[n] = v; auto[n] = v; } else if (a[n]) auto[n] = a[n]; };
  mettre('name', court(s.nom, 40), libre('name') || b.name === neuf.name);
  mettre('what', court(k.offre, 90), libre('what')); mettre('who', court(k.cible, 50), libre('who')); mettre('pb', court(k.probleme, 70), libre('pb'));
  const hex = x => /^#[0-9a-f]{6}$/i.test(x || ''), coul = hex(s.c1) && hex(s.c2) && (force || (b.c1 === neuf.c1 && b.c2 === neuf.c2) || (b.c1 === a.c1 && b.c2 === a.c2)); mettre('c1', s.c1, coul); mettre('c2', s.c2, coul);
  const fr = !k.anglais; /* site en anglais : ses phrases ne vont pas dans une vidéo en français */
  Object.assign(b, { auto, lu: Date.now(), anglais: !fr, titre: fr ? court(s.titre, 90) : '', sous: fr ? s.sous || '' : '', bouton: fr ? court(s.bouton, 22) : '', textes: fr ? [...(s.titres || []), ...(s.phrases || [])].slice(0, 16) : [], metier: k.metier || '', slogan: k.slogan || '', phrase: k.phrase || '', args: k.arguments || [], accroches: k.accroches || [], logo: '', photos: [] });
}
/** Lit le site et remplit la marque. Renvoie '' si tout va bien, sinon ce qu'il faut dire au client. */
function lireSite(url, { force = false, relire = false } = {}) {
  const d = me(), host = cleanUrl(url); if (!d || !host || host === SANS_SITE) return Promise.resolve(SOUCIS.lien);
  if (lecture && lecture.url === url && lecture.d === d) return lecture.p;
  const p = (async () => {
    const r = await appeler('mouvia-site', { url, relire }), b = d.brand; if (me() !== d || cleanUrl(b.lien || b.url) !== host) return '';
    if (!r.site) { b.luErr = SOUCIS[r.erreur] || 'La lecture n’a pas marché. Réessaie dans un instant.'; b.luEssai = Date.now(); save(); noter('probleme', 'lecture_site', r.erreur || 'serveur'); return b.luErr; }
    const ims = [...new Set(r.site.photos || [])].slice(0, 10), lg = r.site.logo || ''; rangerSite(b, r, force); b.luErr = ''; cur.hookSet = 0; cur.hook = 0; save();
    /* on ne garde que les images qu'une vidéo a le droit d'utiliser, assez grandes */
    await Promise.all([lg, ...ims].filter(Boolean).map(u => new Promise(ok => { if (photo(u, ok) || sesPhotos.get(u).im === null) ok(); })));
    if (me() !== d || d.brand !== b) return ''; b.photos = ims.filter(u => { const im = photo(u); return im && im.naturalWidth >= 300 && im.naturalHeight >= 200; }).slice(0, 6); b.logo = photo(lg) ? lg : ''; save(); noter('etape', 'site_lu'); return '';
  })().finally(() => { if (lecture && lecture.p === p) lecture = null; if (me() === d) redessiner(); });
  lecture = { url, d, p }; return p;
}
/* première ouverture (ou ancien client) : le site est lu tout seul, une fois ; après un échec, pas avant une heure */
function lireSiFaut() { const b = me().brand; if (!b.lu && b.url !== SANS_SITE && !lecture && db.session !== DEMO && Date.now() - (b.luEssai || 0) > 36e5) { lireSite(b.lien || b.url); return true; } }
/* l'état vrai de la lecture, jamais « reconnu » sans l'avoir lu */
function etatSite() {
  const b = me().brand, el = $('#siteOk'), rf = $('#siteRefaire'), sans = b.url === SANS_SITE, lit = !!lecture;
  $('#siteUrl').textContent = sans ? 'Aucun site pour l’instant' : b.url; $('#siteForm').hidden = !sans; rf.hidden = sans || lit || !!(b.lu && !b.luErr);
  el.hidden = sans; el.textContent = lit ? 'Lecture de ton site…' : b.lu ? 'Site lu le ' + new Date(b.lu).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) : 'Pas encore lu'; el.classList.toggle('gris', !b.lu);
  $('#siteNote').textContent = b.luErr && !lit ? b.luErr : b.lu && b.anglais && !b.accroches.length ? 'Ton site est en anglais : écris les trois lignes plus bas en français.' : b.lu ? `Repris de ton site : ${[b.titre && 'tes mots', 'tes couleurs', b.logo && 'ton logo', b.photos && b.photos.length && `${b.photos.length} photo${b.photos.length > 1 ? 's' : ''}`].filter(Boolean).join(', ')}.` : '';
}
$('#siteRefaire').addEventListener('click', () => { const b = me().brand; lireSite(b.lien || b.url); etatSite(); });
$('#siteForm').addEventListener('submit', async e => { e.preventDefault(); const u = $('#siteNeuf').value.trim(); if (!changerSite(u)) return toast(SOUCIS.lien); lireSite(u); etatSite(); });
/* nouveau lien : la marque repart de ce site, le ton et les mots interdits restent */
function changerSite(u) { const h = cleanUrl(u); if (!h || !h.includes('.')) return false; const d = me(), v = d.brand; if (h !== v.url) { d.brand = { ...newBrand(u), tone: v.tone, ban: v.ban }; if (v.url === SANS_SITE) ['what', 'who', 'pb', 'whatFromTs'].forEach(k => { if (v[k]) d.brand[k] = v[k]; }); } d.brand.lien = u; d.brand.luEssai = 0; save(); return true; }

function renderCreer() {
  renderTsLink();
  const b = B();
  etatSite();
  if (!cur.style || cur.auto) { cur.style = MVF.conseil(b); cur.auto = 1; }
  $('#styles').innerHTML = STYLES.map(([id, n, d]) => `<button class="opt ${id === cur.style ? 'on' : ''}" data-s="${id}" aria-pressed="${id === cur.style}"><canvas width="216" height="384" data-s="${id}" aria-hidden="true"></canvas><b>${n}</b><span>${d}</span></button>`).join('');
  const vues = () => $$('#styles canvas').forEach(cv => vignette(cv, film(b, cv.dataset.s, currentHook()), 1)); vues(); if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(vues);
  $$('#styles .opt').forEach(x => x.addEventListener('click', () => { cur.style = x.dataset.s; cur.auto = 0; renderCreer(); }));
  $('#hooks').innerHTML = (cur.own ? [{ tag: 'Le tien', text: cur.own, own: 1 }] : []).concat(hookList()).map((h, i) => { const on = cur.own ? h.own : i === cur.hook; return `<button class="hk ${on ? 'on' : ''}" data-i="${h.own ? -1 : (cur.own ? i - 1 : i)}" aria-pressed="${!!on}"><small>${esc(h.tag)}</small><span>« ${esc(h.text)} »</span></button>`; }).join('');
  $$('#hooks .hk').forEach(x => x.addEventListener('click', () => { const i = +x.dataset.i; if (i >= 0) { cur.hook = i; cur.own = ''; } renderCreer(); }));
  { const m = me().brand, vide = !lecture && (!m.what || !m.who || !m.pb), box = $('#manque'); box.hidden = !vide; if (vide && !box.dataset.pret) { box.dataset.pret = 1; $('#mqWhat').value = m.what; $('#mqWho').value = m.who; $('#mqPb').value = m.pb; } }
  $('#voices').innerHTML = VOICES.map(([n, d]) => `<button class="chip ${n === cur.voice ? 'on' : ''}" data-v="${n}" aria-pressed="${n === cur.voice}">${n} · ${d}</button>`).join('');
  $$('#voices .chip').forEach(x => x.addEventListener('click', () => { cur.voice = x.dataset.v; renderCreer(); }));
  $('#durs').innerHTML = DURS.map(n => `<button class="chip ${n === cur.dur ? 'on' : ''}" data-d="${n}" aria-pressed="${n === cur.dur}">${n} s</button>`).join('');
  $$('#durs .chip').forEach(x => x.addEventListener('click', () => { cur.dur = +x.dataset.d; renderCreer(); }));
  const vf = MVF.est(cur.style); $('#formatBox').hidden = !vf; $('#dureeBox').hidden = vf;
  $$('#formats .chip').forEach(x => { const on = x.dataset.f === cur.format; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
  boutonGen();
  if (!cur.last) { main.load(draft()); $('#done').hidden = true; $('#cvStatus').textContent = 'Touche la vidéo pour la lire.'; }
}
$('#manque').addEventListener('submit', e => { e.preventDefault(); const d = me(), v = id => $(id).value.trim().replace(/[.!]+$/, '');
  if (!v('#mqWhat') || !v('#mqWho') || !v('#mqPb')) return toast('Remplis les trois lignes.');
  Object.assign(d.brand, { what: v('#mqWhat'), who: v('#mqWho').replace(/^(les|des|aux) /i, ''), pb: v('#mqPb').replace(/^(de |d’|d')/i, '') }); save(); $('#manque').dataset.pret = ''; cur.last = null; cur.own = ''; renderCreer(); toast('C’est noté. Tes accroches parlent de ton site.'); });
$('#moreHooks').addEventListener('click', () => { cur.hookSet = (cur.hookSet + 1) % jeux(B()).length; cur.hook = 0; cur.own = ''; cur.last = null; renderCreer(); });
$('#ownHook').addEventListener('click', () => { $('#ownTxt').value = cur.own; $('#hookModal').classList.add('on'); $('#ownTxt').focus(); });
$('#ownNo').addEventListener('click', () => $('#hookModal').classList.remove('on'));
$('#ownOk').addEventListener('click', () => { const v = $('#ownTxt').value.trim(); if (v) { cur.own = v; cur.last = null; } $('#hookModal').classList.remove('on'); renderCreer(); });
let extrait = null; $('#listen').addEventListener('click', () => { if (extrait) extrait.pause(); extrait = new Audio(`video/voix-${cur.voice.toLowerCase()}.mp3`); extrait.play().then(() => toast(`Extrait de la voix de ${cur.voice}.`)).catch(() => toast('L’extrait ne s’ouvre pas ici.')); });
$$('#formats .chip').forEach(x => x.addEventListener('click', () => { cur.format = x.dataset.f; renderCreer(); }));
['#styles', '#voices', '#durs', '#hooks', '#formats'].forEach(s => $(s).addEventListener('click', () => { cur.last = null; }, true));
/* image fixe gardée avec la vidéo, pour « Mes vidéos » */
function petiteVue(F){const o=document.createElement('canvas');o.width=F.W/5;o.height=F.H/5;const x=o.getContext('2d');x.scale(.4,.4);dessinerFilm(x,F,F.affiche);return o.toDataURL('image/webp',.72)}
async function generate(fromScript){
  if(rendering||exporting)return;
  const d=me(),owner=db.session;if(!d)return;
  if(usedNow(d)>=maxi(d))return toast('Plus de crédit ce mois.');
  const btn=$('#gen'),pg=$('#prog'),status=$('#cvStatus');
  rendering=true;btn.disabled=true;$('#redo').disabled=true;
  const task=async lock=>{
    if(!lock)throw Error('busy');
    const v=draft();
    if(fromScript!==undefined){
      if(estFilm(v)){const L=fromScript.split('\n').map(x=>x.trim()).filter(Boolean);if(L.length!==lignesFilm(v).length)throw Error('lignes');v.lignes=L;v.hook=L[0];v.script=MVF.dire(L);if(v.script.length>600)throw Error('texte')}
      else v.script=fromScript.trim().slice(0,600);
    }
    if(v.script.trim().length<2)throw Error('texte');
    if(!videoType(true)&&!window.VideoEncoder)throw Error('format');
    await audioEngine().resume();
    if(!await verifierAcces()||db.session!==owner)return;
    main.stop();speaking?.stop();btn.textContent='Création en cours…';
    v.id=crypto.randomUUID();v.date=today();v.caption=makeCaption(v.brand,v.hook);
    pg.hidden=false;pg.textContent='Création de la voix française…';status.textContent='Synthèse ElevenLabs en cours.';
    const durable=await synthesize(v,owner);
    if(owner!==db.session||me()!==d)return;
    if(estFilm(v)){pg.textContent='Préparation de tes photos…';status.textContent='Le film se met en place.';const F=await leFilm(v).p;if(F){v.dur=Math.round(F.dur*10)/10;v.vue=petiteVue(F)}}
    d.used[monthKey()]=(d.used[monthKey()]||0)+1;d.videos.unshift(v);
    let persisted=true;try{localStorage.setItem(KEY,JSON.stringify(db))}catch{persisted=false}
    quota();cur.last=v;
    $('#done').hidden=false;$('#cap').textContent=v.caption;$('#script').value=estFilm(v)?lignesFilm(v).join('\n'):v.script;$('#scriptN').textContent=v.script.length;$('#scriptAide').hidden=!estFilm(v);$('#editBox').hidden=true;
    status.textContent=durable&&persisted?'Vidéo avec voix · '+Math.round(v.dur)+' s · '+(v.format==='paysage'?'1920 × 1080':'1080 × 1920'):'Stockage indisponible. Télécharge ce film avant de quitter la page.';
    $('#dl').textContent=window.VideoEncoder||videoType(true).includes('mp4')?'Télécharger le MP4 avec son':'Télécharger le WebM avec son';
    main.load(v);main.t=0;main.play();
    if(matchMedia('(max-width:1100px)').matches) $('.preview').scrollIntoView({behavior:'smooth',block:'start'});
  };
  try{
    if(navigator.locks)await navigator.locks.request('mouvia-generation',{ifAvailable:true},task);
    else await task(true);
  }catch(e){
    const msg=e.message==='busy'?'Une création est en cours dans un autre onglet.':voiceErrors[e.message]||'Création interrompue. Vérifie ta connexion et ton solde de voix.';
    status.textContent=msg;toast(msg);
  }finally{
    pg.hidden=true;rendering=false;btn.disabled=usedNow(d)>=maxi(d);$('#redo').disabled=false;
    btn.textContent=btn.disabled?'Plus de crédit ce mois':cur.last?'Créer une autre vidéo · 1 crédit':'Générer ma vidéo · 1 crédit'
  }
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
  $('#planHead').innerHTML = [['Tu parles à', cap(b.who)], ['Le problème que tu règles', cap(b.pb)], ['Ton objectif du mois', 'Tes 10 premiers inscrits']].map(([k, v]) => `<div class="card" style="padding:20px"><div class="note" style="font-weight:600">${k}</div><b style="font-size:17px">${esc(v)}</b></div>`).join('');
  $('#wtabs').innerHTML = WEEKS.map((g, i) => { const n = DAYS.filter((_, j) => d.done[i + '-' + j]).length; return `<button class="${i === w ? 'on' : ''}" data-w="${i}" aria-pressed="${i === w}"><b>Semaine ${i + 1} · ${n}/7</b><small>${g}</small></button>`; }).join('');
  $$('#wtabs button').forEach(x => x.addEventListener('click', () => { cur.week = +x.dataset.w; renderPlan(); }));
  $('#days').innerHTML = DAYS.map((day, j) => { const k = w + '-' + j, on = !!d.done[k], st = STYLES.find(s => s[0] === WEEK_STYLE[w][j]); return `<div class="day ${on ? 'fait' : ''}"><button class="tick ${on ? 'on' : ''}" data-k="${k}" aria-pressed="${on}" aria-label="${on ? 'Marquer comme pas fait' : 'Marquer comme fait'} : ${day}">${on ? '✓' : ''}</button><canvas width="162" height="288" data-j="${j}" aria-hidden="true"></canvas><div class="bd"><div><b>${day}</b> <span class="note">${st[1]} · à tester vers ${HOURS[j]}</span></div><b style="font-size:16px">«\u00a0${esc(colle(planHook(b, w, j)))}\u00a0»</b><span class="small soft">Action du jour : ${ACTIONS[j]}</span></div><button class="btn ghost" data-w="${w}" data-j="${j}">Créer</button></div>`; }).join('');
  const vues = () => $$('#days canvas').forEach(cv => vignette(cv, film(b, WEEK_STYLE[w][+cv.dataset.j], colle(planHook(b, w, +cv.dataset.j))))); vues(); if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(vues);
  $$('#days .tick').forEach(x => x.addEventListener('click', () => { d.done[x.dataset.k] = !d.done[x.dataset.k]; save(); renderPlan(); }));
  $$('#days .btn').forEach(x => x.addEventListener('click', () => { const ww = +x.dataset.w, j = +x.dataset.j; cur.own = planHook(b, ww, j); cur.auto = 0; cur.style = WEEK_STYLE[ww][j]; cur.last = null; location.hash = 'espace-creer'; }));
  $('#bio').textContent = `${cap(b.what)}. Pour les ${b.who}. ${parler(b, 'Essaie')}, le lien est juste ici.`;
  const kp = d.kpi[w] || {};
  $('#kpis').innerHTML = [['vues', 'Vues'], ['clics', 'Clics sur ton lien'], ['inscrits', 'Inscrits']].map(([id, l]) => `<div class="kpi"><label for="k-${id}">${l}</label><input class="in" id="k-${id}" data-id="${id}" type="number" inputmode="numeric" min="0" placeholder="0" value="${esc(kp[id] ?? '')}"></div>`).join('');
  $$('#kpis input').forEach(x => x.addEventListener('change', () => { d.kpi[w] = { ...(d.kpi[w] || {}), [x.dataset.id]: x.value }; save(); toast('Chiffres enregistrés.'); }));
}
$('#copyBio').addEventListener('click', () => copy($('#bio').textContent, 'Bio copiée.'));

function renderVideos() {
  const d = me(); $('#vidCount').textContent = d.videos.length ? `${d.videos.length} vidéo${d.videos.length > 1 ? 's' : ''}. Touche une vidéo pour la lire.` : '';
  if (!d.videos.length) { const b = B(), I = [0, 1, 3, 5]; $('#vidCount').textContent = 'Pas encore de vidéo. En voilà quatre, déjà écrites pour ton site.';
    $('#vids').innerHTML = I.map(j => `<div class="vid"><canvas width="540" height="960" data-j="${j}" aria-label="Lire l’aperçu"></canvas><div class="small"><b>${esc(colle(planHook(b, 0, j)))}</b></div><div class="r"><button class="btn cta" data-j="${j}">Créer celle-ci</button></div></div>`).join('');
    const J = I.map((j, i) => { const p = new Player($$('#vids canvas')[i]); p.load(film(b, WEEK_STYLE[0][j], colle(planHook(b, 0, j)))); return p; });
    $$('#vids canvas').forEach((cv, i) => cv.addEventListener('click', () => { J.forEach((p, k) => k !== i && p.stop()); J[i].toggle(); }));
    $$('#vids button').forEach(x => x.addEventListener('click', () => { cur.own = planHook(b, 0, +x.dataset.j); cur.auto = 0; cur.style = WEEK_STYLE[0][+x.dataset.j]; cur.last = null; location.hash = 'espace-creer'; })); return; }
  $('#vids').innerHTML = d.videos.map(v => `<div class="vid"><canvas width="540" height="960" data-id="${esc(v.id)}" aria-label="Lire la vidéo"></canvas><div class="small"><b>${esc(v.hook)}</b></div><div class="note">${esc(v.date)} · ${STYLES.find(s => s[0] === v.style)[1]} · ${Math.round(v.dur)} s</div><div class="r"><button class="btn dark" data-a="dl" data-id="${esc(v.id)}">Télécharger</button><button class="btn ghost" data-a="cap" data-id="${esc(v.id)}">Légende</button><button class="btn ghost" data-a="del" data-id="${esc(v.id)}" aria-label="Supprimer">✕</button></div></div>`).join('');
  const players = {};
  $$('#vids canvas').forEach(cv => { const v = d.videos.find(x => x.id === cv.dataset.id); const p = players[v.id] = new Player(cv); p.load(v); cv.addEventListener('click', () => { Object.values(players).forEach(o => o !== p && o.stop()); p.toggle(); }); });
  $$('#vids [data-a]').forEach(bt => bt.addEventListener('click', () => { const id = bt.dataset.id, a = bt.dataset.a;
    const v = d.videos.find(x => x.id === id); if (a === 'dl') return exportVideo(v); if (a === 'cap') return copy(v.caption, 'Légende copiée.');
    if (a === 'del') { if(v?.narration)voiceFile(v.narration,'del').catch(()=>{}); players[id]?.stop(); if(cur.last===v)cur.last=null; d.videos = d.videos.filter(x => x.id !== id); save(); renderVideos(); toast('Vidéo supprimée.'); } }));
}

/* carrousels : modèles, photos et dessin dans js/carrousels.js */
const CARS = b => MVC.cars(b, parler), CW = MVC.L, CH = MVC.H;
const dessinerSlide = (x, b, c, k) => MVC.dessiner(x, b, c, k);
function renderCarr() {
  const b = B(), C = CARS(b), m = me().brand;
  $('#carrInfo').hidden = !!(m.what && m.who && m.pb);
  $('#carr').innerHTML = C.map((c, i) => `<article class="card car"><div class="bande" tabindex="0" role="group" aria-label="${esc(c.nom)}, ${c.s.length} images à faire glisser">${c.s.map((_, k) => `<canvas width="540" height="675" data-c="${i}" data-k="${k}"></canvas>`).join('')}</div><div class="car-b"><div><b>${esc(c.nom)}</b><span class="note">${c.s.length} images en 4:5</span></div><button class="btn cta" data-d="${i}">Télécharger</button><button class="btn ghost" data-t="${i}">Copier la légende</button></div></article>`).join('');
  const peindre = () => $$('#carr canvas').forEach(cv => { const x = cv.getContext('2d'); x.setTransform(.5, 0, 0, .5, 0, 0); dessinerSlide(x, b, C[+cv.dataset.c], +cv.dataset.k); }); peindre(); MVC.pret(b).then(peindre); MVC.fin(b).then(peindre);
  $$('#carr [data-d]').forEach(x => x.addEventListener('click', () => dlCarr(C[+x.dataset.d], b)));
  $$('#carr [data-t]').forEach(x => x.addEventListener('click', () => copy(`${C[+x.dataset.t].s[0]} ${cap(b.what)}. Lien en bio. ${tags(b)}`, 'Légende copiée.')));
}
async function dlCarr(c, b) {
  toast('Préparation de tes images…');
  await MVC.fin(b);
  const slug = c.nom.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  c.s.forEach((_, k) => setTimeout(() => { const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; dessinerSlide(cv.getContext('2d'), b, c, k);
    cv.toBlob(bl => { const a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = `${slug}-${k + 1}.png`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png'); }, k * 350));
  toast(`${c.s.length} images téléchargées, prêtes à poster.`);
}

const lireMarque = () => ({ ...me().brand, url: cleanUrl($('#bUrl').value) || me().brand.url, name: $('#bName').value.trim() || me().brand.name, what: $('#bWhat').value.trim(), who: $('#bWho').value.trim().replace(/^(les|des|aux) /i, ''), pb: $('#bPb').value.trim().replace(/[.!?]+$/, '').replace(/^(de |d’|d')/i, ''), c1: $('#bC1').value, c2: $('#bC2').value, ban: $('#bBan').value.trim(), tone: ($('#tone .chip.on') || {}).dataset?.v || 'tu' });
function apercuMarque() {
  const m = lireMarque(), b = { ...m, what: m.what || FB.what, who: m.who || FB.who, pb: m.pb || FB.pb }, hook = parler(b, HOOKS[0][0][1](b)), C = CARS(b);
  draw($('#mqVideo').getContext('2d'), { brand: b, style: 'pb', hook, dur: 20, script: makeScript(b, hook, 'pb', 20) }, 7.4);
  const cars = () => [['#mqCar1', 0, 0], ['#mqCar2', 2, 0]].forEach(([id, c, k]) => { const x = $(id).getContext('2d'); x.setTransform(.5, 0, 0, .5, 0, 0); dessinerSlide(x, b, C[c], k); }); cars(); MVC.pret(b).then(cars); MVC.fin(b).then(cars);
  $$('#pals button').forEach(p => p.classList.toggle('on', p.dataset.a.toLowerCase() === m.c1.toLowerCase() && p.dataset.z.toLowerCase() === m.c2.toLowerCase()));
}
let avantMarque = {};
function renderMarque() {
  const b = me().brand; avantMarque = { ...b }; $('#bUrl').placeholder = 'ton-site.base44.app'; $('#bUrl').value = b.url === SANS_SITE ? '' : b.url; $('#bName').value = b.name; $('#bWhat').value = b.what; $('#bWho').value = b.who; $('#bPb').value = b.pb; $('#bC1').value = b.c1; $('#bC2').value = b.c2; $('#bBan').value = b.ban || '';
  $$('#tone .chip').forEach(c => c.classList.toggle('on', c.dataset.v === (b.tone || 'tu')));
  $('#pals').innerHTML = PAL.map(([a, z]) => `<button type="button" data-a="${a}" data-z="${z}" aria-label="Couleurs ${a} et ${z}"><i style="background:${a}"></i><i style="background:${z}"></i></button>`).join('');
  $$('#pals button').forEach(p => p.addEventListener('click', () => { $('#bC1').value = p.dataset.a; $('#bC2').value = p.dataset.z; apercuMarque(); }));
  apercuMarque(); document.fonts && document.fonts.ready.then(apercuMarque);
}
$$('#tone .chip').forEach(c => c.addEventListener('click', () => { $$('#tone .chip').forEach(x => x.classList.remove('on')); c.classList.add('on'); apercuMarque(); }));
$('#brandForm').addEventListener('input', apercuMarque);
$('#brandForm').addEventListener('submit', e => { e.preventDefault(); const m = lireMarque(), autre = m.url !== me().brand.url; if (autre) { const u = $('#bUrl').value.trim(); changerSite(u); ['what', 'who', 'pb', 'c1', 'c2'].forEach(k => { if (m[k] !== avantMarque[k]) me().brand[k] = m[k]; }); if (m.name !== avantMarque.name) me().brand.name = m.name; Object.assign(me().brand, { tone: m.tone, ban: m.ban }); save(); lireSite(u); cur.last = null; renderMarque(); return toast('Nouveau lien enregistré. Mouvia lit ton site.'); }
  Object.assign(me().brand, m); save(); cur.last = null; renderMarque(); toast('Marque enregistrée. Tes accroches, ton plan et tes carrousels sont à jour.'); });
$('#reanalyse').addEventListener('click', async () => { const u = $('#bUrl').value.trim(), bt = $('#reanalyse'), vieux = cleanUrl(u) === me().brand.url; if (!changerSite(u)) return toast('Écris d’abord ton lien.');
  bt.disabled = true; bt.textContent = 'Lecture de ton site…'; const m = await lireSite(u, { force: true, relire: vieux }); bt.disabled = false; bt.textContent = 'Relire mon site'; if (location.hash === '#espace-marque') renderMarque(); toast(m || 'Ton site est lu. Vérifie, puis corrige ce que tu veux.'); });

function renderCompte() {
  const d = me(), u = usedNow(d), ts = d.origin === 'trendsaas';
  $('#accLine').textContent = `${db.session} · ${d.admin ? 'compte admin, accès complet sans paiement' : ts ? 'accès compris avec ton abonnement TrendSaaS' : 'abonnement Mouvia, 30 € par mois'}`;
  $('#usage').innerHTML = [['Vidéos ce mois', `${u} / ${maxi(d)}`, u / maxi(d)], ['Vidéos créées au total', d.videos.length, Math.min(1, d.videos.length / maxi(d))], ['Jours du plan cochés', `${Object.values(d.done).filter(Boolean).length} / 28`, Object.values(d.done).filter(Boolean).length / 28]].map(([l, v, p]) => `<div class="card" style="padding:20px;display:flex;flex-direction:column;gap:10px"><div style="display:flex;justify-content:space-between;gap:10px"><span class="soft">${l}</span><b>${v}</b></div><div class="meter"><i style="width:${Math.round(p * 100)}%"></i></div></div>`).join('');
  $('#accBox').innerHTML = d.admin ? `<b style="font-size:17px">Ton accès</b><p class="soft">Compte admin : tout est ouvert, comme pour un client qui paie, mais rien ne t’est facturé.</p>` : ts ? `<b style="font-size:17px">Ton accès</b><p class="soft">Mouvia est compris dans ton abonnement TrendSaaS. Tu le gères depuis ton espace TrendSaaS : si tu arrêtes TrendSaaS, ton accès Mouvia s'arrête à la fin de la période payée.</p>` : `<b style="font-size:17px">Ton abonnement</b><p class="soft">30 € par mois, sans engagement. Ta prochaine date de paiement et tes factures sont sur la page de paiement Stripe, avec le bouton ci-dessous.</p><div style="display:flex;flex-wrap:wrap;gap:10px"><button class="btn ghost" id="stopSub">Gérer ou arrêter mon abonnement</button></div>`;
  const st = $('#stopSub'); if (st) st.addEventListener('click', () => { if (!CFG.portalUrl) return toast('Écris-nous à contact@mouviaa.com pour arrêter.'); const u = new URL(CFG.portalUrl); u.searchParams.set('prefilled_email', db.session || ''); window.open(u.toString(), '_blank', 'noopener'); });
}
$('#npSave').addEventListener('click', async () => { const p = $('#np1').value; if (p.length < 8) return toast('8 caractères minimum.'); const c = await loadSb(); if (!c) return toast('Réessaie dans un instant.'); const { error } = await c.auth.updateUser({ password: p }); if (error) return toast('Mot de passe non changé : reconnecte-toi puis réessaie.'); $('#np1').value = ''; toast('Mot de passe changé.'); });
['#logout', '#logout2'].forEach(id => $(id).addEventListener('click', () => { if (sb) sb.auth.signOut(); db.session = null; save(); cur = { style: '', format: 'portrait', hookSet: 0, hook: 0, voice: 'Nicolas', dur: 20, own: '', last: null }; location.hash = 'connexion'; }));

/* ---------- premier passage : analyse du site ---------- */
function openOnb() { if ($('#onb').classList.contains('on')) return; const b = me().brand; $('#oUrl').value = b.url === 'mon-site.base44.app' ? '' : b.url; $('#anal').hidden = true; $('#onbGo').disabled = false; $('#onb').classList.add('on'); }
function skipOnb() { const d = me(); d.onbSkip = true; save(); $('#onb').classList.remove('on'); toast('Tu pourras compléter ta marque quand tu veux, dans « Ma marque ».'); }
$('#onbLater').addEventListener('click', skipOnb);
$('#onbForm').addEventListener('submit', e => { e.preventDefault();
  const url = cleanUrl($('#oUrl').value);
  if (!url) return showErr($('#onbErr'), 'Colle le lien de ton site, par exemple ton-site.base44.app');
  showErr($('#onbErr'), ''); const bt = $('#onbGo'), an = $('#anal'), d = me(), brut = $('#oUrl').value.trim(); if (!changerSite(brut)) return showErr($('#onbErr'), SOUCIS.lien);
  bt.disabled = true; bt.textContent = 'Lecture de ton site…'; an.hidden = false; an.innerHTML = '<div class="prog"><div><i></i>Mouvia ouvre ton site et lit tes mots, tes couleurs et tes photos</div></div>';
  lireSite(brut).then(m => { bt.disabled = false; bt.textContent = 'C’est parti'; an.hidden = true; if (me() !== d) return; if (m) return showErr($('#onbErr'), m);
    d.onbSkip = true; save(); $('#onb').classList.remove('on'); cur.last = null; route(); toast(d.brand.accroches.length ? 'Ton site est lu. Crée ta première vidéo.' : 'Ton site est lu. Complète les trois lignes, et c’est prêt.'); });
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
