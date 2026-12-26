// Planches du bestiaire (ou de l'arsenal : ajouter « arsenal »). Usage : node tools/qa/bestiaire.mjs planches.json [arsenal] — [{ "out": "a.png", "cols": 6, "size": [1600, 1000], "cells": [{ "id": "Z001" }] }]
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { createServer } from 'vite';
import { slot } from './studio.mjs';
const require = createRequire(import.meta.url), { chromium } = require('playwright'), jobs = JSON.parse(readFileSync(process.argv[2], 'utf8')); await slot();
const server = await createServer({ server: { port: 0, hmr: false, watch: null }, logLevel: 'error' }); await server.listen(); const url = server.resolvedUrls.local[0];
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let bad = 0; const page = await browser.newPage(), errors = []; page.setDefaultTimeout(280000);
page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error' || (/THREE|shader/i.test(m.text()) && !/parallel_shader/.test(m.text()))) errors.push(m.text().slice(0, 1500)); });
await page.setViewportSize({ width: 1600, height: 1000 }); await page.goto(url + (process.argv[3] ?? 'bestiaire') + '.html'); await page.waitForFunction(() => window.ready).catch(e => errors.push(String(e)));
for (const j of jobs) { const t = Date.now(), n = errors.length, info = await page.evaluate(([c, o]) => window.sheet(c, o), [j.cells, j]).catch(e => { errors.push(String(e).slice(0, 900)); return null; }); mkdirSync(dirname(j.out), { recursive: true }); await page.screenshot({ path: j.out, timeout: 200000 }).catch(e => errors.push(String(e))); console.log(j.out, Date.now() - t, 'ms', JSON.stringify(info), errors.length > n ? '\n' + [...new Set(errors.slice(n))].slice(0, 4).join('\n---\n') : 'aucune erreur'); bad += errors.length - n; }
await browser.close(); await server.close(); process.exit(bad ? 1 : 0);
