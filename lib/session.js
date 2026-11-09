import { SignJWT, jwtVerify } from 'jose';

const COOKIE_NAME = 'bts_session';
const EXPIRY_SECONDS = 7 * 24 * 60 * 60; // 7 days

function getSecretKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('SESSION_SECRET environment variable must be set and at least 32 characters long.');
  }
  return new TextEncoder().encode(secret);
}

export async function signSession(payload = { role: 'owner' }) {
  const key = getSecretKey();
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(key);
}

export async function verifySession(token) {
  if (!token) return null;
  try {
    const key = getSecretKey();
    const { payload } = await jwtVerify(token, key, {
      algorithms: ['HS256'],
    });
    return payload;
  } catch {
    return null;
  }
}

export { COOKIE_NAME, EXPIRY_SECONDS };
