import { db } from 'hatchable';
import { requireArythmAdmin } from 'lib/admin-auth.js';

export const access = 'public';
export const methods = ['GET', 'POST', 'DELETE'];

export default async function (req, res) {
  if (!(await requireArythmAdmin(req, res))) return;
  if (req.method === 'GET') {
    const result = await db.query(
      "SELECT id, title, message, version, action_url, is_active, created_at FROM app_updates ORDER BY created_at DESC LIMIT 30"
    );
    return res.json({ success: true, updates: result.rows });
  }

  if (req.method === 'POST') {
    const body = req.body || {};
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const version = typeof body.version === 'string' ? body.version.trim() : '';
    const actionUrl = typeof body.action_url === 'string' ? body.action_url.trim() : '';

    if (!title || !message) {
      return res.status(400).json({ success: false, error: 'Title and message are required.' });
    }
    if (title.length > 100 || message.length > 1200 || version.length > 40 || actionUrl.length > 500) {
      return res.status(400).json({ success: false, error: 'One or more fields are too long.' });
    }
    if (actionUrl && !/^https:\/\//i.test(actionUrl)) {
      return res.status(400).json({ success: false, error: 'Action link must start with https://.' });
    }

    await db.query('UPDATE app_updates SET is_active = FALSE, updated_at = NOW() WHERE is_active = TRUE');
    const created = await db.query(
      'INSERT INTO app_updates (title, message, version, action_url, is_active) VALUES ($1, $2, $3, $4, TRUE) RETURNING id, title, message, version, action_url, is_active, created_at',
      [title, message, version, actionUrl]
    );
    return res.status(201).json({ success: true, update: created.rows[0] });
  }

  await db.query('UPDATE app_updates SET is_active = FALSE, updated_at = NOW() WHERE is_active = TRUE');
  return res.json({ success: true, message: 'Active update notice cleared.' });
}