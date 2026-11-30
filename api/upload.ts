import { put } from '@vercel/blob';
import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  ALL_ALLOWED_MIME_TYPES,
  sanitizeUploadPathname,
  verifyAdminBearerToken,
} from '../server/blobAuth.ts';

export const config = {
  api: {
    bodyParser: false,
  },
};

const MAX_DIRECT_UPLOAD_BYTES = 15 * 1024 * 1024;

async function readRawBody(req: IncomingMessage, maxBytes: number): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > maxBytes) {
      throw new Error('Arquivo excede o limite de 15 MB para envio direto.');
    }
    chunks.push(buf);
  }
  return Buffer.concat(chunks);
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Método não permitido.' }));
    return;
  }

  try {
    await verifyAdminBearerToken(
      typeof req.headers.authorization === 'string' ? req.headers.authorization : undefined,
    );
  } catch (err) {
    res.statusCode = 401;
    res.end(
      JSON.stringify({
        error: err instanceof Error ? err.message : 'Sessão administrativa inválida.',
      }),
    );
    return;
  }

  const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
  if (!blobToken) {
    res.statusCode = 503;
    res.end(
      JSON.stringify({
        error:
          'BLOB_READ_WRITE_TOKEN não configurado no servidor. Adicione o token do Vercel Blob Storage nas variáveis de ambiente / Secrets para salvar arquivos.',
      }),
    );
    return;
  }

  try {
    const reqUrl = new URL(req.url || '/api/upload', 'http://localhost');
    const folder = reqUrl.searchParams.get('folder') || 'properties/covers';
    const fileName = reqUrl.searchParams.get('filename') || 'arquivo';
    const rawContentType = (
      typeof req.headers['content-type'] === 'string' ? req.headers['content-type'] : ''
    )
      .split(';')[0]
      .trim()
      .toLowerCase();

    if (!ALL_ALLOWED_MIME_TYPES.includes(rawContentType as (typeof ALL_ALLOWED_MIME_TYPES)[number])) {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: 'Formato de arquivo não permitido.' }));
      return;
    }

    const bodyBuffer = await readRawBody(req, MAX_DIRECT_UPLOAD_BYTES);
    if (bodyBuffer.length === 0) {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: 'Arquivo vazio.' }));
      return;
    }

    const pathname = sanitizeUploadPathname(folder, fileName, rawContentType);
    const blob = await put(pathname, bodyBuffer, {
      access: 'public',
      addRandomSuffix: true,
      contentType: rawContentType,
      token: blobToken,
    });

    res.statusCode = 200;
    res.end(
      JSON.stringify({
        url: blob.url,
        pathname: blob.pathname,
        contentType: blob.contentType,
      }),
    );
  } catch (err) {
    res.statusCode = 500;
    res.end(
      JSON.stringify({
        error: err instanceof Error ? err.message : 'Erro ao enviar arquivo para o Vercel Blob.',
      }),
    );
  }
}
