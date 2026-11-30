import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { put } from '@vercel/blob';
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import {
  ALL_ALLOWED_MIME_TYPES,
  sanitizeUploadPathname,
  verifyAdminBearerToken,
} from './server/blobAuth.ts';

const PORT = Number(process.env.PORT) || 3000;
const MAX_DIRECT_UPLOAD_BYTES = 15 * 1024 * 1024;

async function createServer() {
  const app = express();

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      blobConfigured: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
    });
  });

  // Direct authenticated media upload to Vercel Blob Storage
  app.post(
    '/api/upload',
    express.raw({
      type: () => true,
      limit: MAX_DIRECT_UPLOAD_BYTES,
    }),
    async (req, res) => {
      try {
        await verifyAdminBearerToken(req.headers.authorization);
      } catch (err) {
        res.status(401).json({
          error: err instanceof Error ? err.message : 'Sessão administrativa inválida.',
        });
        return;
      }

      const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
      if (!blobToken) {
        res.status(503).json({
          error:
            'BLOB_READ_WRITE_TOKEN não configurado no servidor. Adicione o token do Vercel Blob Storage nas variáveis de ambiente / Secrets.',
        });
        return;
      }

      const rawContentType = (req.headers['content-type'] || '')
        .split(';')[0]
        .trim()
        .toLowerCase();

      if (!ALL_ALLOWED_MIME_TYPES.includes(rawContentType as (typeof ALL_ALLOWED_MIME_TYPES)[number])) {
        res.status(400).json({ error: 'Formato de arquivo não permitido.' });
        return;
      }

      const bodyBuffer = Buffer.isBuffer(req.body) ? req.body : Buffer.from([]);
      if (bodyBuffer.length === 0) {
        res.status(400).json({ error: 'Arquivo vazio.' });
        return;
      }

      try {
        const folder = typeof req.query.folder === 'string' ? req.query.folder : 'properties/covers';
        const filename = typeof req.query.filename === 'string' ? req.query.filename : 'arquivo';
        const pathname = sanitizeUploadPathname(folder, filename, rawContentType);

        const blob = await put(pathname, bodyBuffer, {
          access: 'public',
          addRandomSuffix: true,
          contentType: rawContentType,
          token: blobToken,
        });

        res.json({
          url: blob.url,
          pathname: blob.pathname,
          contentType: blob.contentType,
        });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Falha ao enviar para o Vercel Blob.',
        });
      }
    },
  );

  // Client upload token endpoint for large HD videos (> 4 MB)
  app.post('/api/blob/upload', express.json({ limit: '2mb' }), async (req, res) => {
    const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
    if (!blobToken) {
      res.status(503).json({
        error:
          'BLOB_READ_WRITE_TOKEN não configurado no servidor. Adicione o token do Vercel Blob Storage nas variáveis de ambiente / Secrets.',
      });
      return;
    }

    try {
      const body = req.body as HandleUploadBody;
      const jsonResponse = await handleUpload({
        token: blobToken,
        body,
        request: req,
        onBeforeGenerateToken: async () => {
          await verifyAdminBearerToken(req.headers.authorization);
          return {
            allowedContentTypes: [...ALL_ALLOWED_MIME_TYPES],
            maximumSizeInBytes: 100 * 1024 * 1024,
            addRandomSuffix: true,
          };
        },
        onUploadCompleted: async () => {
          // Completed cleanly
        },
      });

      res.json(jsonResponse);
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Erro ao gerar permissão de upload.',
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

void createServer();
