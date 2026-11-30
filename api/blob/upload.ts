import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  ALL_ALLOWED_MIME_TYPES,
  verifyAdminBearerToken,
} from '../../server/blobAuth.ts';

async function readJsonBody(req: IncomingMessage): Promise<HandleUploadBody> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const text = Buffer.concat(chunks).toString('utf-8');
  return JSON.parse(text) as HandleUploadBody;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Método não permitido.' }));
    return;
  }

  const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
  if (!blobToken) {
    res.statusCode = 503;
    res.end(
      JSON.stringify({
        error:
          'BLOB_READ_WRITE_TOKEN não configurado no servidor. Configure a variável para envios de vídeo.',
      }),
    );
    return;
  }

  try {
    const body = await readJsonBody(req);

    const jsonResponse = await handleUpload({
      token: blobToken,
      body,
      request: req,
      onBeforeGenerateToken: async () => {
        await verifyAdminBearerToken(
          typeof req.headers.authorization === 'string' ? req.headers.authorization : undefined,
        );
        return {
          allowedContentTypes: [...ALL_ALLOWED_MIME_TYPES],
          maximumSizeInBytes: 100 * 1024 * 1024,
          addRandomSuffix: true,
        };
      },
      onUploadCompleted: async () => {
        // Upload finalized cleanly in Vercel Blob Storage
      },
    });

    res.statusCode = 200;
    res.end(JSON.stringify(jsonResponse));
  } catch (err) {
    res.statusCode = 400;
    res.end(
      JSON.stringify({
        error: err instanceof Error ? err.message : 'Falha ao autorizar envio para Vercel Blob.',
      }),
    );
  }
}
