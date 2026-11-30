import fs from 'node:fs';
import path from 'node:path';
import { createRemoteJWKSet, jwtVerify } from 'jose';

const FIREBASE_JWKS = createRemoteJWKSet(
  new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'),
);

export const AUTHORIZED_ADMIN_EMAIL = 'admin@x.com';

export const ALLOWED_UPLOAD_FOLDERS = new Set([
  'properties/covers',
  'properties/gallery',
  'properties/floor-plans',
  'properties/videos',
  'site/hero',
  'site/portrait',
  'site/regions',
  'landing-pages',
]);

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/webp',
  'image/jpeg',
  'image/png',
  'image/avif',
  'image/gif',
] as const;

export const ALLOWED_VIDEO_MIME_TYPES = [
  'video/mp4',
  'video/webm',
  'video/quicktime',
] as const;

export const ALL_ALLOWED_MIME_TYPES = [
  ...ALLOWED_IMAGE_MIME_TYPES,
  ...ALLOWED_VIDEO_MIME_TYPES,
];

const MIME_TO_EXT: Record<string, string> = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/avif': 'avif',
  'image/gif': 'gif',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
};

let cachedProjectId: string | null = null;

export function getFirebaseProjectId(): string {
  if (cachedProjectId) return cachedProjectId;
  if (process.env.FIREBASE_PROJECT_ID) {
    cachedProjectId = process.env.FIREBASE_PROJECT_ID;
    return cachedProjectId;
  }
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    const raw = fs.readFileSync(configPath, 'utf-8');
    const parsed = JSON.parse(raw) as { projectId?: string };
    if (parsed.projectId) {
      cachedProjectId = parsed.projectId;
      return cachedProjectId;
    }
  } catch {
    // Config missing
  }
  throw new Error('Firebase projectId não encontrado para validação de sessão.');
}

export async function verifyAdminBearerToken(authHeader: string | undefined): Promise<{
  uid: string;
  email: string;
}> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('Autenticação administrativa ausente.');
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    throw new Error('Token de autenticação inválido.');
  }

  const projectId = getFirebaseProjectId();
  const { payload } = await jwtVerify(token, FIREBASE_JWKS, {
    issuer: `https://securetoken.google.com/${projectId}`,
    audience: projectId,
  });

  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  const firebaseClaim = payload.firebase as { sign_in_provider?: string } | undefined;

  if (!payload.sub || email !== AUTHORIZED_ADMIN_EMAIL || firebaseClaim?.sign_in_provider !== 'password') {
    throw new Error('Acesso restrito ao administrador autorizado.');
  }

  return { uid: payload.sub, email };
}

export function sanitizeFolder(folderRaw: string | undefined): string {
  const clean = (folderRaw || 'properties/covers').trim().toLowerCase();
  if (ALLOWED_UPLOAD_FOLDERS.has(clean)) {
    return clean;
  }
  return 'properties/covers';
}

export function sanitizeUploadPathname(folderRaw: string | undefined, fileNameRaw: string | undefined, contentType: string): string {
  const folder = sanitizeFolder(folderRaw);
  const ext = MIME_TO_EXT[contentType] || 'bin';
  const baseName = (fileNameRaw || 'midia')
    .replace(/\.[^/.]+$/, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'arquivo';

  return `${folder}/${baseName}-${Date.now()}.${ext}`;
}
