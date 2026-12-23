// À blanc : les appels de dessin sont comptés mais pas exécutés. Le rendu logiciel d'une machine sans carte graphique n'écrase plus la mesure du processeur, et une scène lourde se rejoue en secondes.
// Usage : await page.addInitScript(dry) avant page.goto ; window.dry = false rétablit le dessin.
export const dry = `window.dry = true; {
  const P = WebGL2RenderingContext.prototype, skip = (o, n) => { const f = o[n]; if (f && !f.dry) { o[n] = function (...a) { if (!window.dry) return f.apply(this, a); }; o[n].dry = true; } };
  for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements', 'generateMipmap', 'blitFramebuffer']) skip(P, n);
  const get = P.getExtension; P.getExtension = function (n) { const e = get.call(this, n); if (e && n === 'WEBGL_multi_draw') for (const k of ['multiDrawElementsWEBGL', 'multiDrawArraysWEBGL', 'multiDrawElementsInstancedWEBGL']) skip(e, k); return e; };
}`;
