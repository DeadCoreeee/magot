// Met à jour players.js (Steam) et servers.js (serveurs EU) pour la version site de Magot.
// Lancé toutes les 10 minutes par GitHub Actions (.github/workflows/update-data.yml).
// Serveurs : source principale robrunwiki.net, secours robrunstatus.com.
// Si les deux échouent, l'ancien servers.js est gardé tel quel (dernière liste connue).
import { writeFileSync, readFileSync, existsSync } from 'node:fs';

const UA = { 'User-Agent': 'Magot (companion app)' };

async function players() {
  const r = await fetch('https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=4262460', { headers: UA });
  const j = await r.json();
  const n = j?.response?.player_count;
  if (!Number.isInteger(n)) throw new Error('Steam : réponse inattendue');
  writeFileSync('players.js', `window.__players={n:${n},t:${Date.now()}};`);
  console.log('players', n);
}

function save(rows, src) {
  writeFileSync('servers.js', `window.__servers={t:${Date.now()},src:${JSON.stringify(src)},rows:${JSON.stringify(rows)}};`);
  console.log('servers', rows.length, src);
}

async function fromRobrunwiki() {
  const r = await fetch('https://robrunwiki.net/api/servers', { headers: UA });
  if (!r.ok) throw new Error('robrunwiki : HTTP ' + r.status);
  const txt = await r.text();
  // Même filtre que le lanceur : seulement les serveurs EU, champs validés.
  const re = /\["(EU-\d \d{1,6})","([A-Za-z0-9 '\-]{0,40})",(\d{9,11}),[^\]]*?"(first-timers|veterans)"\]/g;
  const rows = [];
  for (const m of txt.matchAll(re)) rows.push([m[1], m[2], Number(m[3]), m[4]]);
  if (!rows.length) throw new Error('robrunwiki : aucune ligne EU');
  return rows;
}

async function fromRobrunstatus() {
  const r = await fetch('https://robrunstatus.com/servers', { headers: UA });
  if (!r.ok) throw new Error('robrunstatus : HTTP ' + r.status);
  const html = await r.text();
  // Noms et types repris de la dernière liste connue (robrunstatus ne les donne pas).
  const old = new Map();
  if (existsSync('servers.js')) {
    const m = readFileSync('servers.js', 'utf8').match(/rows:(\[.*\])\}/s);
    if (m) for (const row of JSON.parse(m[1])) old.set(row[0], row);
  }
  const re = /<tr data-r="eu"><th scope="row">(EU-\d \d{1,6})<\/th>(?:(?!<\/tr>)[\s\S])*?<time datetime="(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ)"/g;
  const rows = [];
  for (const m of html.matchAll(re)) {
    const wipe = Date.parse(m[2]);
    if (!Number.isFinite(wipe)) continue;
    const o = old.get(m[1]) || [];
    rows.push([m[1], o[1] || '', Math.round(wipe / 1000) - 7 * 86400, o[3] || '']);
  }
  if (!rows.length) throw new Error('robrunstatus : aucune ligne EU');
  return rows;
}

async function servers() {
  try { return save(await fromRobrunwiki(), 'robrunwiki.net'); }
  catch (e) { console.error(e.message, '→ source de secours'); }
  save(await fromRobrunstatus(), 'robrunstatus.com');
}

let failed = false;
for (const job of [players, servers]) {
  try { await job(); } catch (e) { failed = true; console.error(e.message); }
}
process.exitCode = failed ? 1 : 0;
