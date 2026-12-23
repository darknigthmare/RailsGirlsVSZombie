// La photo en grand, à enregistrer à la main : seule façon sûre quand la page est intégrée dans une autre.
import { h, raw, button, download } from '../dom.js';
import { t, num } from '../text.js';
import { head } from './common.js';

const file = p => new File([p.blob], p.name, { type: p.blob.type }), shares = p => { try { return !!navigator.canShare?.({ files: [file(p)] }); } catch { return false; } };
export const keepsake = {
  id: 'keepsake', title: 'keep.title', cls: 'full',
  enter(ui, p) { p.url ??= p.blob ? URL.createObjectURL(p.blob) : ''; p.shares = !!p.blob && shares(p); },
  leave(ui, p) { if (p.url) URL.revokeObjectURL(p.url); p.url = null; },
  view: (ui, p) => h`${head(ui, t('keep.title'), h`${p.shares && button('share', t('keep.share'))}${button('save', t('keep.download'), { cls: p.shares ? 'ghost' : 'go' })}`)}<figure class="keepsake"><img src="${p.url}" alt="${t('keep.alt', { names: p.names })}" ${raw('data-photo')}><figcaption><b>${t('keep.how')}</b> <span class="note">${num(p.w)} × ${num(p.h)}, ${p.name}</span></figcaption></figure>`,
  // Certaines pages intégrées refusent aussi les adresses « blob: » : la même image passe alors en clair dans la page.
  drawn(ui, p, menu) { const n = menu.querySelector('[data-photo]'); n.onerror = () => { n.onerror = null; const r = new FileReader(); r.onload = () => { n.src = r.result; }; r.readAsDataURL(p.blob); }; },
  on: { save(ui, a, el, p) { download(p.name, p.blob); ui.tell(t('keep.tried')); }, async share(ui, a, el, p) { try { await navigator.share({ files: [file(p)] }); } catch (e) { if (e.name !== 'AbortError') ui.toast(t('keep.noshare'), 'bad'); } } }
};
