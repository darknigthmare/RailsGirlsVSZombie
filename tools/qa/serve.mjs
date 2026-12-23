// Sert le jeu aux outils de contrôle. JEU=<dossier> : version déjà compilée (npx vite build --outDir <dossier>), bien plus rapide à charger ; sinon, les sources.
import { createServer, preview } from 'vite';
export async function serve() {
  const dir = process.env.JEU; if (dir) { const s = await preview({ build: { outDir: dir }, preview: { port: 0, host: '127.0.0.1' }, logLevel: 'error' }), { port } = s.httpServer.address(); return { url: `http://127.0.0.1:${port}/`, close: () => s.close() }; }
  const s = await createServer({ server: { port: 0, hmr: false, watch: null }, logLevel: 'error' }); await s.listen(); return { url: s.resolvedUrls.local[0], close: () => s.close() };
}
