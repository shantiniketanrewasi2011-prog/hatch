import { db } from 'hatchable';

export async function requireArythmAdmin(req, res) {
  const token = typeof req.headers?.['x-arythm-session'] === 'string' ? req.headers['x-arythm-session'] : '';
  if (!token || token.length > 200) {
    res.status(401).json({ success: false, error: 'Admin sign-in required.' });
    return false;
  }
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  const tokenHash = Array.from(new Uint8Array(bytes)).map(x => x.toString(16).padStart(2, '0')).join('');
  const found = await db.query('SELECT token_hash FROM arythm_admin_sessions WHERE token_hash = $1 AND expires_at > NOW()', [tokenHash]);
  if (!found.rows.length) {
    res.status(401).json({ success: false, error: 'Your admin session expired. Please sign in again.' });
    return false;
  }
  return true;
}