export const access = 'public';
export const methods = ['GET'];

export default async function (req, res) {
  return res.redirect('/updates-admin.html', 302);
}