import { db } from 'hatchable';
import { requireArythmAdmin } from 'lib/admin-auth.js';

export const access = 'public';
export const methods = ['POST'];

async function sha256(value) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes)).map(x => x.toString(16).padStart(2, '0')).join('');
}

export default async function (req, res) {
  const token = req.headers?.['x-arythm-session'];
  if (typeof token === 'string' && token.length <= 200) {
    await db.query('DELETE FROM arythm_admin_sessions WHERE token_hash = $1', [await sha256(token)]);
  }
  return res.json({ success: true });
}