// Met à jour players.js (Steam) et servers.js (robrunwiki.net) pour la version site de Magot.
// Lancé toutes les 10 minutes par GitHub Actions (.github/workflows/update-data.yml).
import { writeFileSync } from 'node:fs';

const UA = { 'User-Agent': 'Magot (companion app)' };

async function players() {
  const r = await fetch('https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=4262460', { headers: UA });
  const j = await r.json();
  const n = j?.response?.player_count;
  if (!Number.isInteger(n)) throw new Error('Steam : réponse inattendue');
  writeFileSync('players.js', `window.__players={n:${n},t:${Date.now()}};`);
  console.log('players', n);
}

async function servers() {
  const r = await fetch('https://robrunwiki.net/api/servers', { headers: UA });
  const txt = await r.text();
  // Même filtre que le lanceur : seulement les serveurs EU, champs validés.
  const re = /\["(EU-\d \d{1,6})","([A-Za-z0-9 '\-]{0,40})",(\d{9,11}),[^\]]*?"(first-timers|veterans)"\]/g;
  const rows = [];
  for (const m of txt.matchAll(re)) rows.push([m[1], m[2], Number(m[3]), m[4]]);
  if (!rows.length) throw new Error('robrunwiki : aucune ligne EU');
  writeFileSync('servers.js', `window.__servers={t:${Date.now()},rows:${JSON.stringify(rows)}};`);
  console.log('servers', rows.length);
}

let failed = false;
for (const job of [players, servers]) {
  try { await job(); } catch (e) { failed = true; console.error(e.message); }
}
process.exitCode = failed ? 1 : 0;
