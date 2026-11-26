import { db } from 'hatchable';

export const access = 'public';
export const methods = ['GET'];

export default async function (req, res) {
  const result = await db.query(
    "SELECT id, title, message, version, action_url, created_at FROM app_updates WHERE is_active = TRUE ORDER BY created_at DESC LIMIT 1"
  );
  const update = result.rows[0] || null;
  return res.json({
    success: true,
    has_update: Boolean(update),
    update
  });
}