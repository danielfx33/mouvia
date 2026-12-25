/* Mouvia : mesure des visites (Google Analytics 4) et enregistrements d'écran (Microsoft Clarity).

   RÈGLES
   - RIEN ne se charge avant un « Accepter ». « Refuser » = aucun script tiers, aucun cookie.
   - Tant que GA4 et CLARITY sont vides, ce fichier ne fait rien et n'affiche rien.
   - Il ne fait qu'écouter : il ne touche ni à la connexion, ni aux mots de passe, ni au paiement.
   - Aucune saisie n'est jamais envoyée (ni le lien du site collé, ni e-mail, ni mot de passe).
   - Exception voulue : tout en bas, le compteur anonyme de Mouvia (sans cookie, rien n'est gardé sur l'appareil) compte les visites et les problèmes pour l'espace admin.
   - Clarity ne tourne PAS sur /connexion/ et /espace/, ni sur la page de retour de paiement (?sid=). */
(() => {
  'use strict';
  const GA4 = 'G-945HW4H5F6';      // « G-XXXXXXXXXX » : Google Analytics > Admin > Flux de données > le flux web
  const CLARITY = 'zy6773fiah';  // identifiant du projet Clarity : Clarity > Paramètres > Aperçu > ID du projet
  const LEGAL = '/legal.html#cookies';
  const PRIX = 30;     // € par mois, pour l'événement « achat »

  if (!GA4 && !CLARITY) return;

  const CLE = 'mouvia.mesure', EXCLU = 'mouvia.mesure.exclu', SIX_MOIS = 182 * 864e5;
  const chemin = location.pathname;
  const est = re => re.test(chemin);
  const PRIVE = est(/^\/(connexion|espace)(\/|$)/);
  const hash = () => location.hash.replace(/^#/, '');
  const vueNom = () => hash().split('-')[0] || 'accueil';                 // site en ligne = une seule page, les écrans changent avec le # (#offre, #connexion, #espace-…)
  const INSCRIPTION = () => est(/^\/inscription(\/|$)/) || vueNom() === 'offre';
  const PRIVEES = '#v-connexion,#v-bienvenue,#v-espace';                  // écrans connectés : contenu masqué dans Clarity
  const params = new URLSearchParams(location.search);
  const RETOUR_PAIEMENT = params.has('sid');

  /* Tes propres visites : ouvre une fois /?mesure=off sur ton appareil pour ne plus être compté (/?mesure=on pour annuler). */
  try {
    if (params.get('mesure') === 'off') localStorage.setItem(EXCLU, '1');
    if (params.get('mesure') === 'on') localStorage.removeItem(EXCLU);
    if (localStorage.getItem(EXCLU)) return;
  } catch (e) {}

  const lire = () => { try { const v = JSON.parse(localStorage.getItem(CLE)); if (v && v.d && Date.now() - v.d < SIX_MOIS) return v.c; } catch (e) {} return null; };
  const ecrire = c => { try { localStorage.setItem(CLE, JSON.stringify({ c, d: Date.now() })); } catch (e) {} };
  let accord = lire() === 'oui';

  /* ---------- chargement, seulement après « Accepter » ---------- */
  let gaCharge = false, clCharge = false;
  function chargerGA() {
    if (!GA4 || gaCharge) return; gaCharge = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', GA4, {
      allow_google_signals: false, allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname,   // jamais de ?sid= ni d'autre paramètre
      cookie_expires: 34128000                              // 13 mois maximum
    });
    const s = document.createElement('script'); s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA4);
    document.head.appendChild(s);
  }
  function chargerClarity() {
    if (!CLARITY || clCharge || PRIVE || RETOUR_PAIEMENT) return; clCharge = true;
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', CLARITY);
    window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
    masquer();
  }
  /* Clarity masque déjà tous les champs de saisie, quel que soit le mode. On le redit en clair,
     et on masque aussi les messages d'erreur (ils peuvent répéter un e-mail). */
  function masquer() {
    const f = () => document.querySelectorAll('input,textarea,select,[contenteditable],[role="alert"],[role="status"],.erreur,.err,.toast,' + PRIVEES)
      .forEach(e => e.setAttribute('data-clarity-mask', 'true'));
    pret(f); setTimeout(f, 1500);
  }
  function retirer() {   // retrait de l'accord : on coupe et on efface
    if (GA4) window['ga-disable-' + GA4] = true;
    try { if (window.clarity) window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' }); } catch (e) {}
    const hote = location.hostname, parent = hote.replace(/^www\./, '');
    document.cookie.split(';').forEach(c => {
      const n = c.split('=')[0].trim();
      if (/^(_ga|_gid|_gat|_clck|_clsk|CLID|ANONCHK|MR|MUID|SM)(_|$)/.test(n)) {
        [hote, '.' + hote, parent, '.' + parent].forEach(d => { document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=' + d; });
        document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
      }
    });
  }

  /* ---------- événements (aucune donnée personnelle) ---------- */
  function suivre(nom, p) {
    if (!accord) return;
    try {
      if (GA4 && window.gtag) window.gtag('event', nom, p || {});
      if (CLARITY && window.clarity && clCharge) window.clarity('event', nom);
    } catch (e) {}
  }
  const zone = el =>
    el.closest('header,.haut,.top') ? 'haut' : el.closest('.mcta') ? 'barre_mobile' : el.closest('#tarif') ? 'tarif' : el.closest('#demonstrations,#exemples') ? 'demos' :
    el.closest('#fonctions,#comment,#plan') ? 'fonctions' : el.closest('.lienform') ? 'formulaire' : el.closest('footer') ? 'pied' : 'page';

  let dernierEnvoi = 0;
  function envoi(f) {   // un clic + un submit pour le même envoi ne comptent qu'une fois
    const n = Date.now(); if (n - dernierEnvoi < 800) return; dernierEnvoi = n;
    if (f.matches('.lienform')) { const c = f.querySelector('input'); suivre('lien_colle', { rempli: !!(c && c.value.trim()) }); }   // la valeur n'est JAMAIS envoyée
    else if (f.matches('#payForm') || INSCRIPTION()) suivre('inscription_envoyee', { methode: 'email' });
  }

  let ecoute = false;
  function ecouter() {
    if (ecoute) return; ecoute = true;

    document.addEventListener('click', e => {
      const t = e.target && e.target.closest ? e.target : (e.target && e.target.parentElement); if (!t) return;
      const s = t.closest('[data-suivi]'), a = t.closest('a[href]'), v = t.closest('.vue[data-id],.vc[data-id]'), x = t.closest('.vx[data-v]');
      if (s) suivre(s.getAttribute('data-suivi'), { zone: zone(s) });
      else if (a && /^https:\/\/buy\.stripe\.com\//.test(a.href)) suivre('paiement_demarre');
      else if (a && /inscription|^#offre$/.test(a.getAttribute('href'))) suivre('cta_inscription', { zone: zone(a) });
      else if (a && /connexion/.test(a.getAttribute('href'))) suivre('cta_connexion', { zone: zone(a) });
      const b = t.closest('button[type="submit"],form .btn'); if (b && b.closest('form')) envoi(b.closest('form'));   // le site gère souvent le clic lui-même : pas de « submit » dans ce cas
      if (v) suivre('video_ouverte', { video: v.getAttribute('data-id') });
      if (x) suivre('voix_ecoutee', { voix: x.getAttribute('data-v') });
      if (t.closest('#sonFilm,#sonBtn')) suivre('son_active');
      if (t.closest('#gSignup')) { dernierEnvoi = Date.now(); suivre('inscription_envoyee', { methode: 'google' }); }
    }, true);

    document.addEventListener('submit', e => { if (e.target && e.target.matches) envoi(e.target); }, true);

    document.addEventListener('play', e => { const v = e.target; if (v && v.tagName === 'VIDEO' && v.hasAttribute('controls')) suivre('video_lue', { video: (v.getAttribute('src') || '').split('/').pop() }); }, true);

    pret(() => {
      document.querySelectorAll('details').forEach(d => d.addEventListener('toggle', () => {
        const q = d.querySelector('summary'); if (d.open && q) suivre('faq_ouverte', { question: q.textContent.trim().slice(0, 60) });
      }));
      const tarif = document.getElementById('tarif');
      if (tarif && 'IntersectionObserver' in window) {
        const o = new IntersectionObserver(l => { if (l.some(i => i.isIntersecting)) { suivre('tarif_vu'); o.disconnect(); } }, { threshold: 0.5 });
        o.observe(tarif);
      }
    });

    const seuils = [25, 50, 75, 100], faits = {}; let att = false;
    addEventListener('scroll', () => {
      if (att) return; att = true;
      requestAnimationFrame(() => {
        att = false;
        if (vueNom() !== 'accueil' || est(/^\/(connexion|espace)(\/|$)/)) return;
        const h = document.documentElement, haut = h.scrollHeight - innerHeight; if (haut <= 0) return;
        const pct = Math.min(100, (scrollY / haut) * 100);
        seuils.forEach(s => { if (pct >= s - 1 && !faits[s]) { faits[s] = 1; suivre('scroll_profondeur', { pct: s }); } });
      });
    }, { passive: true });

    /* Site en ligne (une seule page) : chaque changement d'écran est une étape de l'entonnoir. */
    let derniere = vueNom();
    addEventListener('hashchange', () => { const v = vueNom(); if (v !== derniere) { derniere = v; suivre('vue_ouverte', { vue: v }); } });
    if (derniere !== 'accueil') suivre('vue_ouverte', { vue: derniere });

    /* Départ vers Stripe : le site y va par du JavaScript (pas un lien). L'API de navigation le voit sans toucher au code du paiement. */
    try { if (window.navigation && navigation.addEventListener) navigation.addEventListener('navigate', e => { try { if (/^https:\/\/buy\.stripe\.com\//.test(e.destination.url)) suivre('paiement_demarre'); } catch (x) {} }); } catch (x) {}

    /* Retour de paiement : un seul « achat » par session, sans jamais envoyer l'identifiant ?sid= */
    if (RETOUR_PAIEMENT) { try { if (!sessionStorage.getItem('mouvia.achat')) { sessionStorage.setItem('mouvia.achat', '1'); suivre('achat', { value: PRIX, currency: 'EUR' }); } } catch (e) {} }
  }

  /* ---------- bandeau : Refuser et Accepter, même taille, même poids ---------- */
  function pret(f) { document.readyState === 'loading' ? addEventListener('DOMContentLoaded', f) : f(); }
  function bandeau() {
    if (document.getElementById('mm-cook')) return;
    const st = document.createElement('style');
    st.textContent = '#mm-cook{position:fixed;z-index:9999;left:12px;right:12px;bottom:12px;max-width:520px;background:#fff;color:#1D1D1F;border:1px solid #D9D9E3;border-radius:22px;box-shadow:0 12px 40px rgba(29,29,31,.18);padding:12px 14px;font:14px/1.4 Inter,system-ui,sans-serif}'
      + '#mm-cook p{margin:0 0 10px}#mm-cook a{color:#5E5CE6;text-decoration:underline}'
      + '#mm-cook .mm-b{display:flex;gap:10px}#mm-cook button{flex:1;min-height:46px;border:0;border-radius:14px;font:600 15px Inter,system-ui,sans-serif;color:#fff;cursor:pointer}'
      + '#mm-cook .mm-non{background:#1D1D1F}#mm-cook .mm-oui{background:#5E5CE6}#mm-cook button:focus-visible{outline:3px solid #1D1D1F;outline-offset:2px}'
      + '@media(min-width:700px){#mm-cook{left:20px;right:auto;bottom:20px;padding:16px 18px;font-size:15px}}';
    document.head.appendChild(st);
    const d = document.createElement('div');
    d.id = 'mm-cook'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Mesure des visites');
    d.innerHTML = '<p>Pour améliorer Mouvia, on mesure les visites et on enregistre l’écran (jamais ce que tu tapes). <a href="' + LEGAL + '">Détails</a></p>'
      + '<div class="mm-b"><button type="button" class="mm-non">Refuser</button><button type="button" class="mm-oui">Accepter</button></div>';
    document.body.appendChild(d);
    const place = () => document.body.style.paddingBottom = (d.offsetHeight + 24) + 'px';
    place();
    const choisir = oui => {
      const avant = accord; ecrire(oui ? 'oui' : 'non'); accord = oui;
      d.remove(); st.remove(); document.body.style.paddingBottom = '';
      if (oui) demarrer(); else if (avant) retirer();
    };
    d.querySelector('.mm-oui').onclick = () => choisir(true);
    d.querySelector('.mm-non').onclick = () => choisir(false);
  }

  function demarrer() {
    if (GA4) window['ga-disable-' + GA4] = false;   // réactive après un retrait
    chargerGA(); chargerClarity(); ecouter();
  }

  /* « Gérer mes cookies » : n'importe quel lien <a data-cookies href="/legal.html#cookies"> rouvre le choix. */
  document.addEventListener('click', e => {
    const c = e.target && e.target.closest && e.target.closest('[data-cookies]');
    if (c) { e.preventDefault(); bandeau(); }
  });
  window.mouviaMesure = { suivre, cookies: bandeau };   // suivre('paiement_demarre') : à appeler juste avant une redirection vers Stripe faite en JavaScript

  pret(() => { if (lire() === null) bandeau(); else if (accord) demarrer(); });
})();

/* Compteur anonyme de Mouvia (25/12/2026), pour l'espace admin de Daniel.
   - Aucun cookie, rien d'écrit ni de lu sur l'appareil (sauf le refus « ?mesure=off » s'il existe), aucun service extérieur.
   - Envoie : la page, téléphone ou ordinateur, le site d'où vient la personne, et les messages d'erreur du site. Jamais ce qui est tapé.
   - Le serveur (fonction mouvia-suivi) ne garde ni l'adresse IP ni le navigateur : voir legal.html#cookies. */
(() => {
  'use strict';
  if (!/^(www\.)?mouviaa\.com$/.test(location.hostname) || navigator.webdriver) return;
  const q = new URLSearchParams(location.search); if (q.get('mesure') === 'off') return;
  const exclu = () => { try { return !!localStorage.getItem('mouvia.mesure.exclu'); } catch (e) { return false; } };
  const ADRESSE = 'https://kfmfbsvvjjlrulgxxmkv.supabase.co/functions/v1/mouvia-suivi';
  const app = location.pathname === '/app.html', file = window.MV_FILE = window.MV_FILE || [], vus = new Set();
  const page = () => app ? (/^#(connexion|offre|bienvenue|espace)/.exec(location.hash) || [])[1] : location.pathname.replace(/index\.html$/, '');
  let source = q.get('utm_source') || ''; try { const h = document.referrer && new URL(document.referrer).hostname; if (!source && h && !/(^|\.)mouviaa\.com$/.test(h)) source = h.replace(/^www\./, ''); } catch (e) {}
  let minuteur;
  const envoyer = () => {
    clearTimeout(minuteur); if (!file.length || exclu()) { file.length = 0; return; }
    const e = file.splice(0, 20).filter(x => { const c = x.join('|'); if (x[0] !== 'page' && vus.has(c)) return false; vus.add(c); return true; }); if (!e.length) return;
    try { fetch(ADRESSE, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ e, a: matchMedia('(max-width:860px),(pointer:coarse)').matches ? 'tel' : 'ordi', s: source }) }).catch(() => {}); } catch (er) {}
  };
  const noter = (...x) => { file.push(x); clearTimeout(minuteur); minuteur = setTimeout(envoyer, 400); };
  let derniere = ''; const voir = () => { const p = page(); if (p && p !== derniere) { derniere = p; noter('page', p); } };
  addEventListener('mv-suivi', () => { clearTimeout(minuteur); minuteur = setTimeout(envoyer, 400); });
  addEventListener('hashchange', voir); addEventListener('pagehide', envoyer);
  if (!app) addEventListener('error', e => { if ((e.filename || '').startsWith(location.origin)) noter('probleme', 'erreur_page', e.message); });
  if (/^Page introuvable/.test(document.title)) noter('probleme', 'page_introuvable', location.pathname); else voir();
  if (file.length) envoyer();
})();
