import { admin } from 'hatchable';

export const access = 'admin';
export const methods = ['GET'];

export default async function (req, res) {
  const allowed = await admin.require(req, res);
  if (!allowed) return;
  return res.redirect('/updates-admin.html', 302);
}