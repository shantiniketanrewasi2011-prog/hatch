import { db } from 'hatchable';

export const access = 'public';
export const methods = ['GET', 'POST'];

const validVisitor = value => typeof value === 'string' && /^[a-f0-9-]{36}$/i.test(value);
const counts = async () => {
  const [visitors, downloads, likes] = await Promise.all([
    db.query('SELECT COUNT(*)::int AS total FROM arythm_visitors'),
    db.query('SELECT COUNT(*)::int AS total FROM arythm_download_clicks'),
    db.query('SELECT COUNT(*)::int AS total FROM arythm_likes')
  ]);
  return {
    visitors: visitors.rows[0].total,
    downloads: downloads.rows[0].total,
    likes: likes.rows[0].total
  };
};

export default async function (req, res) {
  if (req.method === 'GET') {
    const [stats, comments] = await Promise.all([
      counts(),
      db.query("SELECT id, display_name, body, created_at FROM arythm_comments WHERE status = 'approved' ORDER BY created_at DESC LIMIT 30")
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
    return res.json({ success: true, stats: { ...stats, github_downloads: githubDownloads }, comments: comments.rows });
  }

  const body = req.body || {};
  const visitor = body.visitor_key;
  if (!validVisitor(visitor)) return res.status(400).json({ success: false, error: 'Invalid visitor token.' });

  if (body.action === 'visit') {
    await db.query(
      'INSERT INTO arythm_visitors (visitor_key) VALUES ($1) ON CONFLICT (visitor_key) DO UPDATE SET last_seen = NOW(), visit_count = arythm_visitors.visit_count + 1',
      [visitor]
    );
    return res.json({ success: true });
  }
  if (body.action === 'download') {
    await db.query('INSERT INTO arythm_download_clicks (visitor_key) VALUES ($1)', [visitor]);
    return res.json({ success: true });
  }
  if (body.action === 'like') {
    await db.query('INSERT INTO arythm_likes (visitor_key) VALUES ($1) ON CONFLICT (visitor_key) DO NOTHING', [visitor]);
    return res.json({ success: true });
  }
  if (body.action === 'unlike') {
    await db.query('DELETE FROM arythm_likes WHERE visitor_key = $1', [visitor]);
    return res.json({ success: true });
  }
  if (body.action === 'comment') {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!message || message.length > 500 || name.length > 30) {
      return res.status(400).json({ success: false, error: 'Please use a name under 30 characters and a comment under 500 characters.' });
    }
    if (/@/.test(message) || /(?:\+?\d[\s().-]*){8,}/.test(message)) {
      return res.status(400).json({ success: false, error: 'Please do not include email addresses or phone numbers in comments.' });
    }
    const recent = await db.query(
      "SELECT COUNT(*)::int AS total FROM arythm_comments WHERE visitor_key = $1 AND created_at > NOW() - INTERVAL '1 hour'",
      [visitor]
    );
    if (recent.rows[0].total >= 3) return res.status(429).json({ success: false, error: 'Please wait before sending another comment.' });
    const saved = await db.query(
      'INSERT INTO arythm_comments (visitor_key, display_name, body) VALUES ($1, $2, $3) RETURNING id',
      [visitor, name || 'Listener', message]
    );
    return res.status(201).json({ success: true, pending: true, id: saved.rows[0].id });
  }
  return res.status(400).json({ success: false, error: 'Unknown action.' });
}