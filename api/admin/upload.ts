// POST /api/admin/upload: the raw image file as the request body (PNG, JPEG or WEBP, up to 4 MB; Vercel functions
// accept about 4.5 MB). The type is checked by the file's first bytes. Returns { url } of the public image.
import { adminJson, sameOrigin } from '../_blog-http.js';
import { isAdmin } from '../_admin-auth.js';
import { hasBlob, uploadImage } from '../_blog-store.js';
import { MAX_IMAGE_BYTES, sniffImage } from '../_image.js';

const TOO_BIG = 'התמונה גדולה מדי (עד 4MB).';

export async function POST(request: Request): Promise<Response> {
  if (!sameOrigin(request)) return adminJson({ error: 'הבקשה נחסמה.' }, 403);
  if (!isAdmin(request)) return adminJson({ error: 'צריך להתחבר מחדש.' }, 401);
  if (!hasBlob()) return adminJson({ error: 'האחסון של הבלוג לא מחובר (Vercel Blob).' }, 503);

  if (Number(request.headers.get('content-length') ?? '0') > MAX_IMAGE_BYTES) return adminJson({ error: TOO_BIG }, 413);

  let bytes: Uint8Array;
  try {
    bytes = new Uint8Array(await request.arrayBuffer());
  } catch {
    return adminJson({ error: 'ההעלאה נכשלה. נסו שוב.' }, 400);
  }
  if (!bytes.length) return adminJson({ error: 'לא נבחר קובץ.' }, 400);
  if (bytes.length > MAX_IMAGE_BYTES) return adminJson({ error: TOO_BIG }, 413);

  const type = sniffImage(bytes);
  if (!type) return adminJson({ error: 'אפשר להעלות רק JPG, PNG או WEBP.' }, 415);

  try {
    return adminJson({ url: await uploadImage(bytes, type.mime, type.ext) }, 201);
  } catch (err) {
    console.error('[admin] Image upload failed', err instanceof Error ? err.message : 'unknown');
    return adminJson({ error: 'ההעלאה נכשלה. נסו שוב.' }, 502);
  }
}
