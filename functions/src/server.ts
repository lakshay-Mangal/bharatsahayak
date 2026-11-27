import * as http from 'http';
import * as fs from 'fs';
import * as path from 'path';
import { health, chatWithSahayak, speak, verifyDocument, whatsappWebhook } from './index';

const port = Number(process.env.PORT || 8080);
const staticDir = process.env.STATIC_DIR || path.join(__dirname, '..', 'public');
const hasStaticBundle = fs.existsSync(path.join(staticDir, 'index.html'));
const MAX_BODY_BYTES = 16 * 1024 * 1024; // 16 MB for up to 3 base64 files/images

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

const API_ROUTES = new Set([
  '/health',
  '/api/health',
  '/chatWithSahayak',
  '/api/chatWithSahayak',
  '/speak',
  '/api/speak',
  '/verifyDocument',
  '/api/verifyDocument',
  '/whatsappWebhook',
  '/api/whatsappWebhook',
]);

function applyCorsHeaders(res: http.ServerResponse): void {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Webhook-Token');
}

function readRequestBody(req: http.IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    req.on('data', chunk => {
      const buf = Buffer.from(chunk);
      totalBytes += buf.length;
      if (totalBytes > MAX_BODY_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(buf);
    });
    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      const raw = Buffer.concat(chunks).toString('utf8');
      const contentType = String(req.headers['content-type'] || '').toLowerCase();
      if (contentType.includes('application/x-www-form-urlencoded')) {
        const params = new URLSearchParams(raw);
        const parsed: Record<string, string> = {};
        params.forEach((v, k) => {
          parsed[k] = v;
        });
        resolve(parsed);
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function serveStaticFile(filePath: string, res: http.ServerResponse): void {
  const ext = path.extname(filePath).toLowerCase();
  const baseName = path.basename(filePath);
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  const isNoCache =
    baseName === 'index.html' ||
    baseName === 'ngsw.json' ||
    baseName === 'ngsw-worker.js' ||
    baseName === 'manifest.webmanifest';

  res.statusCode = 200;
  res.setHeader('Content-Type', contentType);
  res.setHeader(
    'Cache-Control',
    isNoCache ? 'no-cache, no-store, must-revalidate' : 'public, max-age=31536000, immutable'
  );
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const fullUrl = new URL(req.url || '/', `http://localhost:${port}`);
  const urlPath = decodeURIComponent(fullUrl.pathname);

  // Attach parsed query params like Express req.query
  const queryObj: Record<string, string> = {};
  fullUrl.searchParams.forEach((v, k) => {
    queryObj[k] = v;
  });
  (req as http.IncomingMessage & { query?: Record<string, string>; body?: unknown }).query = queryObj;

  if (API_ROUTES.has(urlPath)) {
    applyCorsHeaders(res);
    if (req.method === 'OPTIONS') {
      res.statusCode = 204;
      res.end();
      return;
    }
  }

  // Augment Node ServerResponse with Express-style helpers expected by Firebase onRequest
  const expressRes = res as unknown as {
    status: (code: number) => typeof expressRes;
    json: (data: unknown) => void;
    send: (data: unknown) => void;
  };
  expressRes.status = (code: number) => {
    res.statusCode = code;
    return expressRes;
  };
  expressRes.json = (data: unknown) => {
    if (!res.headersSent) {
      res.setHeader('Content-Type', 'application/json');
    }
    res.end(JSON.stringify(data));
  };
  expressRes.send = (data: unknown) => {
    res.end(typeof data === 'string' ? data : JSON.stringify(data));
  };

  if (urlPath === '/health' || urlPath === '/api/health') {
    health(req as never, expressRes as never);
    return;
  }

  if (
    urlPath === '/chatWithSahayak' ||
    urlPath === '/api/chatWithSahayak' ||
    urlPath === '/speak' ||
    urlPath === '/api/speak' ||
    urlPath === '/verifyDocument' ||
    urlPath === '/api/verifyDocument' ||
    urlPath === '/whatsappWebhook' ||
    urlPath === '/api/whatsappWebhook'
  ) {
    if (req.method === 'POST') {
      try {
        (req as http.IncomingMessage & { body?: unknown }).body = await readRequestBody(req);
      } catch (err) {
        const isTooLarge = err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE';
        res.statusCode = isTooLarge ? 413 : 400;
        res.setHeader('Content-Type', 'application/json');
        res.end(
          JSON.stringify({
            error: isTooLarge
              ? 'Uploaded files are too large. Maximum 4 MB per file (up to 3 files).'
              : 'Invalid request body',
          })
        );
        return;
      }
    }

    if (urlPath === '/chatWithSahayak' || urlPath === '/api/chatWithSahayak') {
      await chatWithSahayak(req as never, expressRes as never);
      return;
    }
    if (urlPath === '/speak' || urlPath === '/api/speak') {
      await speak(req as never, expressRes as never);
      return;
    }
    if (urlPath === '/verifyDocument' || urlPath === '/api/verifyDocument') {
      await verifyDocument(req as never, expressRes as never);
      return;
    }
    if (urlPath === '/whatsappWebhook' || urlPath === '/api/whatsappWebhook') {
      await whatsappWebhook(req as never, expressRes as never);
      return;
    }
  }

  // Serve Angular PWA static files if bundled in container
  if (hasStaticBundle && (req.method === 'GET' || req.method === 'HEAD')) {
    const resolvedRoot = path.resolve(staticDir);
    const relativePath = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
    const candidate = path.resolve(resolvedRoot, relativePath);

    if (candidate.startsWith(resolvedRoot) && fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      serveStaticFile(candidate, res);
      return;
    }

    if (!path.extname(urlPath)) {
      serveStaticFile(path.join(resolvedRoot, 'index.html'), res);
      return;
    }
  }

  if (!hasStaticBundle && urlPath === '/') {
    applyCorsHeaders(res);
    health(req as never, expressRes as never);
    return;
  }

  res.statusCode = 404;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(port, () => {
  console.log(
    `BharatSahayak Cloud Run server listening on port ${port} (static PWA: ${hasStaticBundle})`
  );
});
