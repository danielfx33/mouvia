/* Mouvia : espace admin, chargé seulement par le compte admin (voir openPane dans app.js).
   Aucun chiffre ni secret ici : tout vient de la fonction serveur mouvia-admin, qui refuse les autres comptes. */
window.MouviaAdmin = (() => {
  const zone = () => document.querySelector('#p-admin');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nb = n => Number(n || 0).toLocaleString('fr-FR'), pl = (n, un, des) => `${nb(n)} ${n > 1 ? des : un}`;
  const quand = d => new Date(d).toLocaleString('fr-FR', { timeZone: 'Europe/Paris', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const jourLong = j => new Date(j + 'T12:00:00Z').toLocaleDateString('fr-FR', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' });
  const jourCourt = (j, semaine) => new Date(j + 'T12:00:00Z').toLocaleDateString('fr-FR', semaine ? { timeZone: 'UTC', weekday: 'short' } : { timeZone: 'UTC', day: 'numeric', month: 'short' });
  const PERIODES = [[1, 'Aujourd’hui'], [7, '7 jours'], [30, '30 jours']];
  const MESURES = { visiteurs: ['Visiteurs', 'visiteur', 'visiteurs'], inscrits: ['Inscrits', 'inscrit', 'inscrits'], problemes: ['Gens avec un problème', 'personne', 'personnes'] };
  const NOMS = { connexion: 'Connexion', inscription: 'Inscription', paiement: 'Paiement', video: 'Création de la vidéo', erreur_page: 'Bug sur une page', hors_ligne: 'Le site n’a pas pu se charger en entier', page_introuvable: 'Page introuvable' };
  let periode = 7, mesure = 'visiteurs', demander = null, donnees = null, tour = 0;

  /* une échelle ronde : le haut du graphique tombe sur un nombre facile à lire */
  const haut = m => { if (m <= 4) return 4; const p = 10 ** Math.floor(Math.log10(m)); return [1, 2, 4, 5, 10].map(x => x * p).find(x => x >= m); };

  function graphique(d) {
    const [titre, un, des] = MESURES[mesure], l = d.jours || [], H = haut(Math.max(0, ...l.map(j => j[mesure])));
    const semaine = l.length <= 7, pas = semaine ? 1 : 7;
    return `<div class="card adm-g"><b class="adm-t">${titre} par jour</b>
      <div class="adm-plot" role="group" aria-label="${titre} par jour"><i class="adm-l" style="bottom:100%"><span>${nb(H)}</span></i><i class="adm-l" style="bottom:50%"><span>${nb(H / 2)}</span></i><i class="adm-l z" style="bottom:0"><span>0</span></i>
      <div class="adm-b">${l.map((j, i) => `<button type="button"${i < l.length * .3 ? ' class="g"' : i >= l.length * .7 ? ' class="d"' : ''} aria-label="${esc(jourLong(j.jour))} : ${pl(j[mesure], un, des)}"><i style="height:${j[mesure] / H * 100}%"></i><span class="adm-bulle"><b>${pl(j[mesure], un, des)}</b>${esc(jourLong(j.jour))}</span></button>`).join('')}</div></div>
      <div class="adm-x" aria-hidden="true">${l.map((j, i) => `<span>${(l.length - 1 - i) % pas ? '' : esc(jourCourt(j.jour, semaine))}</span>`).join('')}</div></div>`;
  }
  function problemes(d) {
    const l = d.problemes || [];
    return `<div class="card adm-c"><b class="adm-t">Les problèmes</b>${l.length ? `<ul class="adm-ul">${l.map(p => `<li><div><b>${esc(NOMS[p.nom] || p.nom)}</b>${p.detail ? `<span class="soft">${esc(p.detail)}</span>` : ''}<span class="note">Dernière fois : ${quand(p.dernier)} · ${p.tel && p.ordi ? 'téléphone et ordinateur' : p.tel ? 'téléphone' : 'ordinateur'}</span></div><span class="pill">${pl(p.gens, 'personne', 'personnes')}</span></li>`).join('')}</ul>` : '<p class="soft">Aucun problème sur cette période.</p>'}</div>`;
  }
  function inscrits(d) {
    const l = d.derniers || [];
    return `<div class="card adm-c"><b class="adm-t">Les inscrits</b>${l.length ? `<ul class="adm-ul">${l.map(i => `<li><div><b class="adm-m">${esc(i.email)}</b><span class="note">${quand(i.le)}${i.origine === 'trendsaas' ? '' : i.moyen === 'google' ? ' · avec Google' : ' · avec e-mail et mot de passe'}</span></div><span class="pill${i.paye || i.origine === 'trendsaas' ? '' : ' gris'}">${i.origine === 'trendsaas' ? 'Client TrendSaaS' : i.paye ? 'Paie 30 €' : 'N’a pas payé'}</span></li>`).join('')}</ul>` : '<p class="soft">Personne ne s’est inscrit sur cette période.</p>'}</div>`;
  }
  function dessiner() {
    const d = donnees, z = zone(); if (!z) return;
    const depuis = d && d.depuis ? `Visites et problèmes comptés depuis le ${quand(d.depuis)}. Une personne qui revient un autre jour est recomptée. Tes propres visites ne comptent pas.` : 'Le compteur de visites vient de démarrer.';
    const cartes = d ? [['visiteurs', d.visiteurs, pl(d.pages, 'page vue', 'pages vues')], ['inscrits', d.inscrits, `dont ${nb(d.inscrits_trendsaas)} de TrendSaaS · ${pl(d.payants, 'abonné paie', 'abonnés paient')} en ce moment`], ['problemes', d.gens_problemes, d.gens_problemes ? 'détail plus bas' : 'rien à signaler']] : [];
    z.innerHTML = `<div class="adm-h"><div><h1>Admin</h1><p class="soft">Visible par toi seul.</p></div><div class="chips" role="group" aria-label="Période">${PERIODES.map(([n, t]) => `<button type="button" class="chip${n === periode ? ' on' : ''}" aria-pressed="${n === periode}" data-j="${n}">${t}</button>`).join('')}</div></div>`
      + (d ? `<div class="grid3 adm-3" style="margin-top:0">${cartes.map(([k, v, s]) => `<button type="button" class="card adm-n${k === mesure && periode > 1 ? ' on' : ''}" ${periode > 1 ? `aria-pressed="${k === mesure}"` : 'disabled'} data-m="${k}"><span class="soft">${MESURES[k][0]}</span><strong>${nb(v)}</strong><span class="note">${s}</span></button>`).join('')}</div>${periode > 1 ? graphique(d) : ''}<div class="adm-2">${problemes(d)}${inscrits(d)}</div><p class="note">${depuis}</p>` : '<div class="card"><p class="soft" role="status">Chargement des chiffres…</p></div>');
    z.querySelectorAll('[data-j]').forEach(b => b.onclick = () => { periode = +b.dataset.j; charger(); });
    z.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mesure = b.dataset.m; dessiner(); z.querySelector(`[data-m="${mesure}"]`).focus({ preventScroll: true }); });
  }
  async function charger() {
    const n = ++tour; donnees = null; dessiner();
    const r = await demander({ jours: periode }); if (n !== tour) return;
    if (r && !r.erreur) { donnees = r; return dessiner(); }
    const m = r && r.erreur === 'interdit' ? 'Ce compte n’est pas admin.' : 'Les chiffres n’ont pas pu se charger.';
    zone().querySelector('.card').innerHTML = `<p class="soft" role="alert">${m}</p><button type="button" class="btn ghost" style="margin-top:12px">Réessayer</button>`;
    zone().querySelector('.card .btn').onclick = charger;
  }
  return { ouvrir(f) { demander = f; charger(); } };
})();
