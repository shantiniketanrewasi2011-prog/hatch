export const access = 'public';
export const methods = ['POST'];

const SALT_B64 = '2+zSKA1aD/BLVySzbtAa6Q==';
const HASH_B64 = 'ot5u8upMKuPR59ZyD0Xu68v+mjCryAaQADuPjZGi2Yg=';
const ITERATIONS = 600000;

function fromBase64(value) {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export default async function (req, res) {
  const password = req.body && req.body.password;
  if (typeof password !== 'string' || password.length < 1 || password.length > 128) {
    return res.status(401).json({ success: false, error: 'Incorrect password.' });
  }

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derived = new Uint8Array(await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: fromBase64(SALT_B64), iterations: ITERATIONS, hash: 'SHA-256' },
    key,
    256
  ));
  const expected = fromBase64(HASH_B64);
  let difference = derived.length ^ expected.length;
  for (let i = 0; i < Math.min(derived.length, expected.length); i++) difference |= derived[i] ^ expected[i];

  if (difference !== 0) {
    return res.status(401).json({ success: false, error: 'Incorrect password.' });
  }
  return res.json({ success: true, redirect: '/updates-admin.html' });
}