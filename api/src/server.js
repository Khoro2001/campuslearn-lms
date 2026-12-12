import { CampusLearn, createApp } from './app.js';
import { prepareDatabase } from './db.js';
import express from 'express';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const secret = process.env.JWT_SECRET;
if (!secret || secret.length < 16) {
  console.error('Set JWT_SECRET to a random string of at least 16 characters.');
  process.exit(1);
}

const store = await prepareDatabase();
const app = createApp(new CampusLearn(store), { jwtSecret: secret, corsOrigin: process.env.CORS_ORIGIN || true });
// Serve the built web app from the same address when it is present (Docker image, or after `npm run build -w web`).
const webDir = resolve(process.env.WEB_DIR || new URL('../../web/dist', import.meta.url).pathname);
if (existsSync(webDir)) {
  app.use(express.static(webDir));
  app.get(/^(?!\/api\/).*/, (req, res) => res.sendFile(resolve(webDir, 'index.html')));
}
const port = Number(process.env.PORT || 4000);
app.listen(port, () => console.log(`CampusLearn API on http://localhost:${port}`));
