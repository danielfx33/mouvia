/* Détourage dans l'appareil du client, à part pour ne pas bloquer la page. Aucune photo ne part sur un serveur. */
import * as ort from './ort.wasm.min.mjs';
ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = new URL('./', import.meta.url).href;
let pret;
onmessage = async ({ data: { id, px } }) => {
  try {
    const s = await (pret ||= ort.InferenceSession.create(new URL('./u2netp.onnx', import.meta.url).href, { executionProviders: ['wasm'] }));
    const N = 320, n = N * N, x = new Float32Array(3 * n); let m = 1; for (let i = 0; i < px.length; i++) if (i % 4 !== 3 && px[i] > m) m = px[i];
    for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) x[c * n + i] = (px[i * 4 + c] / m - [.485, .456, .406][c]) / [.229, .224, .225][c];
    const r = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', x, [1, 3, N, N]) }), y = r[s.outputNames[0]].data; let a = 1, b = 0; for (const v of y) { if (v < a) a = v; if (v > b) b = v; }
    const o = new Uint8ClampedArray(n); for (let i = 0; i < n; i++) o[i] = (y[i] - a) / (b - a) * 255; postMessage({ id, o }, [o.buffer]);
  } catch (e) { postMessage({ id, erreur: String(e) }); }
};
