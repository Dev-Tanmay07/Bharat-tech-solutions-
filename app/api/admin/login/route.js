import { NextResponse } from 'next/server';
import { q } from '@/lib/db';
import { verifyPassword } from '@/lib/auth';
import { signSession, COOKIE_NAME, EXPIRY_SECONDS } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    const forwarded = request.headers.get('x-forwarded-for');
    const ip = forwarded ? forwarded.split(',')[0].trim() : '127.0.0.1';

    // Rate limiting: 5 or more failed attempts in the last 15 minutes
    try {
      const attempts = await q(
        "SELECT COUNT(*)::int AS count FROM login_attempts WHERE ip = $1 AND at > NOW() - INTERVAL '15 minutes'",
        [ip]
      );
      const failedCount = attempts[0]?.count || 0;
      if (failedCount >= 5) {
        return NextResponse.json(
          { error: 'Too many attempts, try again in 15 minutes.' },
          { status: 429 }
        );
      }
    } catch (dbErr) {
      console.error('Rate limit query failed:', dbErr.message);
    }

    const body = await request.json().catch(() => ({}));
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required.' },
        { status: 400 }
      );
    }

    let owner = null;
    try {
      const rows = await q('SELECT * FROM owner WHERE LOWER(email) = $1 LIMIT 1', [email]);
      if (rows && rows.length > 0) {
        owner = rows[0];
      }
    } catch (queryErr) {
      console.error('Owner query failed:', queryErr.message);
    }

    // Always run bcrypt.compare (using dummy hash if owner not found) to prevent timing attacks
    const isValid = await verifyPassword(password, owner ? owner.password_hash : null);

    if (!owner || !isValid) {
      // Record failed login attempt
      try {
        await q('INSERT INTO login_attempts (ip) VALUES ($1)', [ip]);
      } catch (logErr) {
        console.error('Failed to log attempt:', logErr.message);
      }

      return NextResponse.json(
        { error: 'Incorrect email or password.' },
        { status: 401 }
      );
    }

    // Success: clear failed attempts for this IP
    try {
      await q('DELETE FROM login_attempts WHERE ip = $1', [ip]);
    } catch (delErr) {
      console.error('Failed to clear attempts:', delErr.message);
    }

    // Create session token
    const token = await signSession({ role: 'owner', email: owner.email });

    const isProd = process.env.NODE_ENV === 'production';
    const response = NextResponse.json({ success: true, message: 'Logged in successfully.' });

    response.cookies.set({
      name: COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax',
      path: '/',
      maxAge: EXPIRY_SECONDS,
    });

    return response;
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json(
      { error: 'An unexpected error occurred during login.' },
      { status: 500 }
    );
  }
}
