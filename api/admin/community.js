import { db } from 'hatchable';
import { requireArythmAdmin } from 'lib/admin-auth.js';

export const access = 'public';
export const methods = ['GET', 'POST'];

export default async function (req, res) {
  if (!(await requireArythmAdmin(req, res))) return;
  if (req.method === 'GET') {
    const [visitors, downloads, likes, comments, recent] = await Promise.all([
      db.query('SELECT COUNT(*)::int AS total FROM arythm_visitors'),
      db.query('SELECT COUNT(*)::int AS total FROM arythm_download_clicks'),
      db.query('SELECT COUNT(*)::int AS total FROM arythm_likes'),
      db.query("SELECT COUNT(*)::int AS total FROM arythm_comments WHERE status = 'pending'"),
      db.query('SELECT id, display_name, body, status, created_at FROM arythm_comments ORDER BY created_at DESC LIMIT 100')
    ]);
    let githubDownloads = null;
    try {
      const releaseResponse = await fetch('https://api.github.com/repos/shantiniketanrewasi2011-prog/Amusic.app/releases/tags/First_release', {
        headers: { 'Accept': 'application/vnd.github+json', 'User-Agent': 'Arythm-Website' }
      });
      if (releaseResponse.ok) {
        const release = await releaseResponse.json();
        const apk = (release.assets || []).find(asset => asset.name === 'Amusic.apk');
        if (apk) githubDownloads = apk.download_count;
      }
    } catch (_) {}
    return res.json({
      success: true,
      stats: {
        visitors: visitors.rows[0].total,
        downloads: downloads.rows[0].total,
        github_downloads: githubDownloads,
        likes: likes.rows[0].total,
        pending_comments: comments.rows[0].total
      },
      comments: recent.rows
    });
  }

  const body = req.body || {};
  const id = Number(body.id);
  const action = body.action;
  if (!Number.isSafeInteger(id) || id < 1) return res.status(400).json({ success: false, error: 'Invalid comment ID.' });
  if (action === 'delete') {
    await db.query('DELETE FROM arythm_comments WHERE id = $1', [id]);
  } else if (action === 'approve' || action === 'hide') {
    await db.query('UPDATE arythm_comments SET status = $1 WHERE id = $2', [action === 'approve' ? 'approved' : 'hidden', id]);
  } else {
    return res.status(400).json({ success: false, error: 'Unknown moderation action.' });
  }
  return res.json({ success: true });
}