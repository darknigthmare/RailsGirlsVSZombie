// Une application réduite à ce qu'Elysium demande : rendu, profil, options. Chargée par tools/qa/elysium.mjs.
import * as T from 'three';
import { Profile } from '/src/meta/profile.js'
import { openElysium } from '/src/ui/elysium/index.js'
import { CAST, NAMES, EVENTS } from '/src/data/elysium/index.js'
import { flatOf } from '/src/ui/elysium/panels.js'
import { openGame } from '/src/ui/elysium/games/index.js'
import { SHOPS } from '/src/meta/economy.js'
import * as life from '/src/ui/elysium/life.js';
class App { constructor() { const r = this.renderer = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); r.toneMapping = T.NoToneMapping; r.outputColorSpace = T.LinearSRGBColorSpace; r.setPixelRatio(Number(new URLSearchParams(location.search).get('ratio')) || 1); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; document.body.prepend(r.domElement); this.scene = new T.Scene(); this.quality = 1; this.options = { motion: 0.3 }; this.resize(); } setMode(m) { this.mode = m; } resize() { this.renderer.setSize(innerWidth, innerHeight); } draw() {} }
window.make = async (chapter = 1, more) => { window.hub?.close(true); window.app?.renderer.dispose(); window.app?.renderer.forceContextLoss(); window.app?.renderer.domElement.remove(); const app = window.app = new App(), p = app.profile = new Profile(); p.data.campaign.chapter = chapter; p.data.campaign.civilians.saved = chapter * 60; NAMES.slice(0, Math.min(20, 2 + chapter)).forEach(n => { p.data.heroes[n].unlocked = true; }); for (const k of Object.keys(p.data.resources)) p.data.resources[k] = 9000; more?.(p, life); window.exits = 0; const hub = window.hub = await openElysium(app, () => { window.exits++; }); hub.instant = true; return true; };
Object.assign(window, { EVENTS, SHOPS, flatOf, openGame }); window.life = life; window.CAST = CAST; window.step = async (n, dt = 0.1) => { for (let i = 0; i < n; i++) { app.draw(dt); await new Promise(r => setTimeout(r, 0)); } }; window.settle = async (n = 0) => { const t = Date.now(); while (hub.depot.foundry.left > n && Date.now() - t < 240000) await new Promise(r => setTimeout(r, 150)); return Date.now() - t; }; window.ready = true;
