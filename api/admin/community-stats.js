import { db } from 'hatchable';

export const access = 'admin';
export const methods = ['GET'];

export default async function (req, res) {
  const [visitors, downloads, likes, pending, totalComments] = await Promise.all([
    db.query('SELECT COUNT(*)::int AS total FROM arythm_visitors'),
    db.query('SELECT COUNT(*)::int AS total FROM arythm_download_clicks'),
    db.query('SELECT COUNT(*)::int AS total FROM arythm_likes'),
    db.query("SELECT COUNT(*)::int AS total FROM arythm_comments WHERE status = 'pending'"),
    db.query('SELECT COUNT(*)::int AS total FROM arythm_comments')
  ]);
  return res.json({
    success: true,
    stats: {
      visitors: visitors.rows[0].total,
      downloads: downloads.rows[0].total,
      likes: likes.rows[0].total,
      pending_comments: pending.rows[0].total,
      total_comments: totalComments.rows[0].total
    }
  });
}