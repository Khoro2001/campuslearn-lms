import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import { CampusLearn, AppError } from '@campuslearn/core';
import { ROUTES } from '@campuslearn/core/routes';

/** Builds the HTTP API around a CampusLearn service. */
export function createApp(service, { jwtSecret, corsOrigin = true, tokenHours = 8 } = {}) {
  if (!jwtSecret) throw new Error('JWT secret missing');
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        'frame-src': ["'self'", 'https://www.youtube-nocookie.com', 'https://player.vimeo.com'],
        'img-src': ["'self'", 'data:', 'https:'],
        'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        'font-src': ["'self'", 'data:', 'https://fonts.gstatic.com']
      }
    }
  }));
  app.use(cors({ origin: corsOrigin }));
  app.use(express.json({ limit: '15mb' })); // up to five 2 MB attachments, base64-encoded

  const loginLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many sign-in attempts. Try again in 15 minutes.' } });
  app.use('/api/auth', loginLimit);

  app.get('/health', (req, res) => res.json({ status: 'ok' }));

  // Who is calling: a signed, unexpired token, for a user who still exists and is active.
  const identify = async (req) => {
    const h = req.headers.authorization || '';
    if (!h.startsWith('Bearer ')) return null;
    try {
      const claims = jwt.verify(h.slice(7), jwtSecret);
      const user = await service.store.get('users', claims.sub);
      if (!user || user.active === false) return null;
      return { id: user.id, role: user.role, email: user.email };
    } catch {
      return null;
    }
  };

  for (const [method, path, fn, opts = {}] of ROUTES) {
    if (typeof service[fn] !== 'function') throw new Error(`Route ${path} points at missing method ${fn}`);
    app[method.toLowerCase()](`/api${path}`, async (req, res) => {
      try {
        const actor = await identify(req);
        if (!actor && !opts.public) return res.status(401).json({ error: 'Please sign in.' });
        const args = { ...req.query, ...(req.body || {}), ...req.params };
        const result = await service[fn](actor, args);
        if (fn === 'login' || fn === 'register') {
          const token = jwt.sign({ sub: result.id, role: result.role }, jwtSecret, { expiresIn: `${tokenHours}h` });
          return res.status(fn === 'register' ? 201 : 200).json({ token, user: result });
        }
        if (fn === 'gradebookCsv') {
          res.set('Content-Type', 'text/csv; charset=utf-8');
          res.set('Content-Disposition', `attachment; filename="${result.filename}"`);
          return res.send('﻿' + result.csv);
        }
        if (fn === 'downloadFile') {
          res.set('Content-Type', result.type || 'application/octet-stream');
          res.set('Content-Disposition', `attachment; filename="${String(result.name).replace(/"/g, '')}"`);
          return res.send(Buffer.from(result.data, 'base64'));
        }
        res.status(method === 'POST' ? 201 : 200).json(result);
      } catch (e) {
        if (e instanceof AppError) return res.status(e.status).json({ error: e.message });
        if (e && (e.number === 2627 || e.number === 2601)) return res.status(409).json({ error: 'That value is already in use.' });
        if (e && e.number === 547) return res.status(409).json({ error: 'That change conflicts with related records.' });
        console.error(e);
        res.status(500).json({ error: 'Something went wrong on the server.' });
      }
    });
  }

  app.use('/api', (req, res) => res.status(404).json({ error: 'No such endpoint.' }));
  app.use((err, req, res, next) => {
    if (err.type === 'entity.too.large') return res.status(413).json({ error: 'That upload is too large.' });
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'The request body is not valid JSON.' });
    console.error(err);
    res.status(500).json({ error: 'Something went wrong on the server.' });
  });
  return app;
}

export { CampusLearn };
