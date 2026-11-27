import { db } from 'hatchable';

export const access = 'public';
export const methods = ['POST'];

const PASSWORD_HASH = '40f5694bf4df27243a389e50bb8a17ce0468ae907439b20cc4d016728db8a19c';

async function sha256(value) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes)).map(x => x.toString(16).padStart(2, '0')).join('');
}

export default async function (req, res) {
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!password || password.length > 200) return res.status(401).json({ success: false, error: 'Incorrect password.' });
  const supplied = await sha256(password);
  if (supplied !== PASSWORD_HASH) return res.status(401).json({ success: false, error: 'Incorrect password.' });
  const token = crypto.randomUUID() + crypto.randomUUID();
  const tokenHash = await sha256(token);
  await db.query('DELETE FROM arythm_admin_sessions WHERE expires_at < NOW()');
  await db.query('INSERT INTO arythm_admin_sessions (token_hash, expires_at) VALUES ($1, NOW() + INTERVAL \'8 hours\')', [tokenHash]);
  return res.json({ success: true, token, expires_in: 28800 });
}