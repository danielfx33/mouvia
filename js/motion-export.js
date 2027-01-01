/* Mouvia · fabrique du film (01/01/2027).
   Le film n'est plus filmé en direct : chaque image est dessinée puis rangée dans le fichier, à 60 images par seconde.
   Un téléphone lent met plus de temps, mais le fichier est aussi fluide que sur un ordinateur. Rien ne part sur un serveur.
   MVE.son(film, voix) → AudioBuffer (voix, musique et bruits mélangés). MVE.fabriquer(film, son, options) → Blob. */
const MVE = (() => {
const ICI = (document.currentScript && document.currentScript.src || location.href).replace(/js\/[^/]*$/, ''), HZ = 48000, MES = 4 * 60 / 122, DEPART = 1.6167;
const SONS = {}, charger = nom => SONS[nom] ||= fetch(`${ICI}sons-motion/${nom}.mp3`).then(r => { if (!r.ok) throw Error('son'); return r.arrayBuffer(); }).then(b => new OfflineAudioContext(2, HZ, HZ).decodeAudioData(b)).catch(e => { delete SONS[nom]; throw e; });
const db = x => 10 ** (x / 20);

/* niveau ressenti (méthode des plateformes, simplifiée) : on ignore les silences */
async function niveau(buf) {
  const o = new OfflineAudioContext(buf.numberOfChannels, buf.length, HZ), s = o.createBufferSource(), a = o.createBiquadFilter(), h = o.createBiquadFilter(); s.buffer = buf; a.type = 'highshelf'; a.frequency.value = 1500; a.gain.value = 4; h.type = 'highpass'; h.frequency.value = 60; s.connect(a).connect(h).connect(o.destination); s.start();
  const r = await o.startRendering(), C = [...Array(r.numberOfChannels)].map((_, i) => r.getChannelData(i)), n = Math.round(HZ * .4), pas = n >> 2, P = []; for (let i = 0; i + n <= r.length; i += pas) { let e = 0; C.forEach(c => { for (let j = i; j < i + n; j += 2) e += c[j] * c[j]; }); P.push(e * 2 / n); }
  const moy = L => L.reduce((x, y) => x + y, 0) / (L.length || 1), L = x => -.691 + 10 * Math.log10(x + 1e-12); let Q = P.filter(x => L(x) > -70); const g = L(moy(Q)) - 10; Q = Q.filter(x => L(x) > g); return L(moy(Q));
}
/* aucune crête au-dessus de -1,2 dB : le volume baisse un peu avant, puis remonte */
function plafonner(buf, gain) {
  const C = [...Array(buf.numberOfChannels)].map((_, i) => buf.getChannelData(i)), n = buf.length, B = 48, T = db(-1.2), m = Math.ceil(n / B), G = new Float32Array(m + 1).fill(1);
  for (let i = 0; i < m; i++) { let p = 0; for (const c of C) for (let j = i * B; j < Math.min(n, (i + 1) * B); j++) p = Math.max(p, Math.abs(c[j])); p *= gain; if (p > T) G[i] = T / p; }
  const V = new Float32Array(m + 1).fill(1), av = 5; for (let i = 0; i < m; i++) { let g = 1; for (let j = Math.max(0, i - 1); j <= Math.min(m - 1, i + av); j++) g = Math.min(g, G[j]); V[i] = g; } for (let i = 1; i <= m; i++) V[i] = Math.min(V[i], V[i - 1] + (1 - V[i - 1]) * .012);
  for (const c of C) for (let j = 0; j < n; j++) { const i = Math.floor(j / B), k = (j % B) / B, x = c[j] * gain * (V[i] + (V[i + 1] - V[i]) * k); c[j] = Math.max(-T, Math.min(T, x)); } return buf;
}
async function son(F, voix) {
  const noms = [...new Set(F.sons.map(s => s[1]))], piste = F.musique.piste, [fond, ...L] = await Promise.all([piste ? 'musique-' + piste : 'fond', ...noms].map(charger)), S = Object.fromEntries(noms.map((n, i) => [n, L[i]]));
  const D = F.dur, o = new OfflineAudioContext(2, Math.ceil(D * HZ), HZ), { fort, creux, fin } = F.musique, vx = voix && F.vrai, nv = vx ? await niveau(voix) : 0;
  const finir = async () => {
  F.sons.forEach(([t, n, v]) => { const s = o.createBufferSource(), q = o.createGain(); s.buffer = S[n]; q.gain.value = v * .5; s.connect(q).connect(o.destination); t >= 0 ? s.start(t) : s.start(0, Math.min(-t, s.buffer.duration)); });
  if (vx) { const k = db(-17 - nv); F.segments.forEach((s, i) => { const suite = F.segments[i + 1], a = Math.max(0, s.de - .05), z = Math.min(s.a + .22, suite ? Math.max(s.a, suite.de - .03) : voix.duration), b = o.createBufferSource(), q = o.createGain(), t = Math.max(0, s.t - (s.de - a)); b.buffer = voix; q.gain.setValueAtTime(0, t); q.gain.linearRampToValueAtTime(k, t + .02); q.gain.setValueAtTime(k, Math.max(t + .03, t + z - a - .05)); q.gain.linearRampToValueAtTime(0, t + z - a); b.connect(q).connect(o.destination); b.start(t, a, z - a); }); }
  const r = await o.startRendering(), n = await niveau(r); return plafonner(r, db(Math.max(-12, Math.min(12, -14 - n + .4))));
  };
  /* la musique démarre pour que son premier temps fort tombe pile sur le logo */
  if (piste) { /* musique écrite pour le modèle : elle part avec la première image, déjà calée sur ses temps */
    const m = o.createBufferSource(), g = o.createGain(); m.buffer = fond; m.connect(g).connect(o.destination); m.start(0); const v = F.musique.fort ?? .62; g.gain.setValueAtTime(v, 0); if (vx) F.segments.forEach(s => { const z = s.t + s.a - s.de; g.gain.setTargetAtTime(v * .42, Math.max(0, s.t - .1), .05); g.gain.setTargetAtTime(v, z, .12); }); g.gain.setTargetAtTime(0, Math.max(0, D - .9), .22); return finir(); }
  const m = o.createBufferSource(), lp = o.createBiquadFilter(), gm = o.createGain(); m.buffer = fond; lp.type = 'lowpass'; lp.Q.value = .4; let dep = DEPART - fort; while (dep < 0) dep += MES; m.loop = true; m.loopStart = DEPART; m.loopEnd = DEPART + Math.floor((fond.duration - DEPART - .05) / MES) * MES; m.connect(lp).connect(gm).connect(o.destination); m.start(0, dep);
  lp.frequency.setValueAtTime(480, 0); lp.frequency.setValueAtTime(480, Math.max(.01, fort - .5)); lp.frequency.exponentialRampToValueAtTime(1400, fort - .02); lp.frequency.setValueAtTime(20000, fort);
  const M = .5, g = gm.gain; g.setValueAtTime(0, 0); g.linearRampToValueAtTime(M * .8, .12);
  const pts = [[fort, M]]; /* la voix passe devant la musique */
  if (vx) F.segments.forEach(s => { const a = s.t, z = s.t + s.a - s.de, v = a < fort ? M * .5 : M * .5; pts.push([a - .1, null], [a, v], [z, v], [z + .28, a < fort ? M * .8 : M]); });
  pts.sort((a, b) => a[0] - b[0]); let av = M * .8; for (const [t, v] of pts) { if (t < .13) { if (v !== null) av = v; continue; } if (v === null) g.linearRampToValueAtTime(av, t); else { g.linearRampToValueAtTime(v, t); av = v; } }
  /* petits silences juste avant les deux grands coups */
  const gc = o.createGain(); gm.disconnect(); gm.connect(gc).connect(o.destination); gc.gain.setValueAtTime(1, 0); [fort, fin[1]].forEach(t => { gc.gain.setValueAtTime(1, t - .4); gc.gain.linearRampToValueAtTime(.12, t - .12); gc.gain.setValueAtTime(.12, t - .015); gc.gain.linearRampToValueAtTime(1, t); }); gc.gain.setValueAtTime(1, D - 1.1); gc.gain.linearRampToValueAtTime(0, D - .03);
  return finir();
}

const possible = async F => { try { if (!window.VideoEncoder) return false; const m = await import(ICI + 'js/outils/in.js'); return await m.canEncodeVideo('avc', { width: F.W, height: F.H, bitrate: 12e6 }); } catch { return false; } };
async function fabriquer(F, audio, { avance = () => {}, arret = () => false, flou, ips = 60 } = {}) {
  const m = await import(ICI + 'js/outils/in.js'); if (audio && !await m.canEncodeAudio('aac', { numberOfChannels: 2, sampleRate: HZ, bitrate: 192000 })) (await import(ICI + 'js/outils/aac.js')).registerAacEncoder();
  const cv = document.createElement('canvas'), im = document.createElement('canvas'); cv.width = im.width = F.W; cv.height = im.height = F.H; const c = cv.getContext('2d', { alpha: false }), d = im.getContext('2d', { alpha: false });
  /* le flou de mouvement : plusieurs instants mélangés dans la même image. Autant que l'appareil peut en dessiner. */
  if (!flou) { const t0 = performance.now(); for (let i = 0; i < 6; i++) F.peindre(d, F.dur * (i + .5) / 6); d.getImageData(0, 0, 1, 1); const ms = (performance.now() - t0) / 6; flou = ms < 14 ? 4 : ms < 26 ? 3 : 2; }
  const sortie = new m.Output({ format: new m.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new m.BufferTarget() }), vid = new m.CanvasSource(cv, { codec: 'avc', bitrate: 12e6, keyFrameInterval: 2 }); sortie.addVideoTrack(vid, { frameRate: ips }); let aud; if (audio) { aud = new m.AudioBufferSource({ codec: 'aac', bitrate: 192000 }); sortie.addAudioTrack(aud); }
  try {
    await sortie.start(); if (aud) { await aud.add(audio); aud.close(); }
    const N = Math.floor(F.dur * ips), ouv = .5 / ips; for (let i = 0; i < N; i++) { const t = i / ips; for (let k = 0; k < flou; k++) { F.peindre(d, Math.max(0, t + (flou > 1 ? (k / (flou - 1) - .5) * ouv : 0))); c.globalAlpha = 1 / (k + 1); c.drawImage(im, 0, 0); } await vid.add(t, 1 / ips); if (i % 6 === 0) { avance(i / N); if (arret()) throw Error('arret'); await new Promise(ok => { const k = new MessageChannel(); k.port1.onmessage = () => { k.port1.close(); ok(); }; k.port2.postMessage(0); }); } }
    vid.close(); await sortie.finalize(); avance(1); return new Blob([sortie.target.buffer], { type: 'video/mp4' });
  } catch (e) { try { await sortie.cancel(); } catch { /* déjà arrêté */ } throw e; }
}
return { son, fabriquer, possible, niveau };
})();
