import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import {
  extractClientIp,
  getFollowersPublicPath,
  handleAdminLogin,
  handleAdminLogout,
  handleAdminSetup,
  handleAdminStatus,
  handleFollowersUpload,
} from './api/_lib/followersServer.js';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const DIST_DIR = path.resolve(process.cwd(), 'dist');

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  app.get('/followers_1.json', (_req, res) => {
    const {publicDir, filePath} = getFollowersPublicPath();
    if (!filePath.startsWith(publicDir + path.sep) || !fs.existsSync(filePath)) {
      res.status(404).json({error: 'followers_1.json not found'});
      return;
    }
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.sendFile(filePath);
  });

  app.get('/api/admin/status', (req, res) => {
    const result = handleAdminStatus(req.headers.authorization);
    res.setHeader('Cache-Control', 'no-store');
    res.status(result.status).json(result.body);
  });

  app.post('/api/admin/setup', express.json({limit: '32kb'}), (req, res) => {
    const result = handleAdminSetup(req.body as Record<string, unknown> | undefined);
    res.setHeader('Cache-Control', 'no-store');
    res.status(result.status).json(result.body);
  });

  app.post('/api/admin/login', express.json({limit: '32kb'}), (req, res) => {
    const result = handleAdminLogin(
      extractClientIp(req),
      req.body as Record<string, unknown> | undefined,
    );
    res.setHeader('Cache-Control', 'no-store');
    res.status(result.status).json(result.body);
  });

  app.post('/api/admin/logout', (req, res) => {
    const result = handleAdminLogout(req.headers.authorization);
    res.setHeader('Cache-Control', 'no-store');
    res.status(result.status).json(result.body);
  });

  app.post('/api/followers/upload', express.json({limit: '15mb'}), async (req, res) => {
    const result = await handleFollowersUpload(
      req.headers.authorization,
      req.body as Record<string, unknown> | undefined,
    );
    res.setHeader('Cache-Control', 'no-store');
    res.status(result.status).json(result.body);
  });

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(DIST_DIR, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sheru Bhai Village 3D server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
