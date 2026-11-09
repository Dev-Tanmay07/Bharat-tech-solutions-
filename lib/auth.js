import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { verifySession, COOKIE_NAME } from './session';

// Dummy hash for constant-time comparison when owner is not found
const DUMMY_HASH = '$2a$12$e80yqVb0vjI7BwRkV0g8f.tUqZcZ3P0y7wKqKzM2pL9eY0iUo3j8q';

export async function hashPassword(plainTextPassword) {
  return await bcrypt.hash(plainTextPassword, 12);
}

export async function verifyPassword(plainTextPassword, storedHash) {
  return await bcrypt.compare(plainTextPassword, storedHash || DUMMY_HASH);
}

export async function isOwner() {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return false;

    const payload = await verifySession(token);
    return Boolean(payload && payload.role === 'owner');
  } catch {
    return false;
  }
}
