// Kleine server voor de Mac Mini: serveert de gebouwde app (dist/) en bewaart
// een back-up van de spelvoortgang in data/<profiel>.json, plus één kopie per dag
// in data/backups/<profiel>/<datum>.json (de laatste 30 dagen). Voordat er iets terug-
// gezet wordt of een botsing is, komt er een extra kopie bij (de laatste 30).
// Start: `npm start` (na `npm run build`). Luistert standaard alleen op
// 127.0.0.1; `tailscale serve` maakt hem bereikbaar via HTTPS in je tailnet.
import { serve } from '@hono/node-server';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.PORT ?? 3000);
const hostname = process.env.HOST ?? '127.0.0.1';
const app = createApp({
  distDir: join(root, 'dist'),
  dataDir: resolve(process.env.DATA_DIR ?? join(root, 'data')),
});

serve({ fetch: app.fetch, port, hostname }, (info) => {
  console.log(`Tafelspel draait op http://${info.address}:${info.port}`);
});
