import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type Response } from 'express';
import {
  clearSessionCookie,
  authRateLimit,
  createRoleGuard,
  extractSessionFromReq,
  hashPassword,
  SESSION_TTL_MS,
  setSessionCookie,
  signSessionToken,
  verifyPassword,
  type AuthenticatedRequest,
} from './server/auth';
import { db } from './server/db';
import { validateContactForm, validateRentalInterestForm, validateRepairForm } from './src/utils/catalog';

const PORT = Number(process.env.PORT || 3000);
const UPLOADS_DIR = path.resolve('server/uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const app = express();
app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});
app.use(express.json({ limit: '15mb' }));

// Static assets & uploaded images
app.use('/uploads', express.static(UPLOADS_DIR));
app.use('/src/assets/images', express.static(path.resolve('src/assets/images')));

// Real-time Server-Sent Events (SSE) clients for instant catalog/settings sync
const sseClients = new Set<Response>();
function broadcastUpdate(eventType: 'catalog-updated' | 'settings-updated' | 'repairs-updated') {
  const payload = `event: ${eventType}\ndata: ${JSON.stringify({ ts: Date.now() })}\n\n`;
  for (const client of sseClients) {
    client.write(payload);
  }
}

app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();
  res.write(`event: connected\ndata: ${JSON.stringify({ ok: true })}\n\n`);
  sseClients.add(res);
  req.on('close', () => {
    sseClients.delete(res);
  });
});

// Helper to save base64 image uploads securely on disk
async function saveBase64Image(dataUrl: string, prefix: string): Promise<string> {
  const match = /^data:image\/(png|jpe?g|webp);base64,([A-Za-z0-9+/=]+)$/i.exec(dataUrl);
  if (!match) {
    throw new Error('Invalid image format. Only PNG, JPG, or WebP images are supported.');
  }
  const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > 6 * 1024 * 1024) {
    throw new Error('Image exceeds 6 MB limit.');
  }
  const filename = `${prefix}-${crypto.randomUUID()}.${ext}`;
  const contentType = ext === 'jpg' ? 'image/jpeg' : `image/${ext}`;
  const remoteUrl = await db.uploadImage(filename, buffer, contentType);
  if (remoteUrl) return remoteUrl;
  fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer);
  return `/uploads/${filename}`;
}

// ---------- PUBLIC ENDPOINTS ----------

app.get('/api/public/bootstrap', (_req, res) => {
  res.json(db.getPublicCatalogBundle());
});

app.get('/api/public/laptops/:slug', (req, res) => {
  const item = db.getPublicLaptops().find((l) => l.slug === req.params.slug);
  if (!item) {
    res.status(404).json({ error: 'Laptop not found.' });
    return;
  }
  res.json(item);
});

app.get('/api/public/accessories/:slug', (req, res) => {
  const item = db.getPublicAccessories().find((a) => a.slug === req.params.slug);
  if (!item) {
    res.status(404).json({ error: 'Accessory not found.' });
    return;
  }
  res.json(item);
});

app.post('/api/public/repairs', async (req, res) => {
  try {
    const {
      customer_name = '',
      mobile_number = '',
      laptop_brand = '',
      laptop_model = '',
      repair_type = '',
      problem_description = '',
      preferred_contact_method = 'WhatsApp',
      images = [],
    } = req.body ?? {};

    const errors = validateRepairForm({
      customer_name,
      mobile_number,
      laptop_brand,
      laptop_model,
      repair_type,
      problem_description,
    });
    if (Object.keys(errors).length > 0) {
      res.status(400).json({ error: 'Please complete all required repair enquiry fields.', errors });
      return;
    }

    const savedUrls: string[] = [];
    if (Array.isArray(images)) {
      for (const img of images.slice(0, 4)) {
        if (typeof img === 'string' && img.startsWith('data:image/')) {
          savedUrls.push(await saveBase64Image(img, 'repair'));
        }
      }
    }

    const created = db.createRepairRequest({
      customer_name,
      mobile_number,
      laptop_brand,
      laptop_model,
      repair_type,
      problem_description,
      preferred_contact_method: preferred_contact_method === 'Phone Call' ? 'Phone Call' : 'WhatsApp',
      image_urls: savedUrls,
    });

    broadcastUpdate('repairs-updated');
    res.status(201).json({ enquiry: created });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unable to submit repair enquiry.';
    res.status(400).json({ error: message });
  }
});

app.post('/api/public/rental-interest', (req, res) => {
  const {
    full_name = '',
    phone = '',
    email = '',
    customer_type = 'Individual',
    laptop_preference = '',
    duration_months = '1–3 Months',
    notes = '',
  } = req.body ?? {};

  const errors = validateRentalInterestForm({ full_name, phone, email });
  if (Object.keys(errors).length > 0) {
    res.status(400).json({ error: 'Please verify your contact details.', errors });
    return;
  }

  const state = db.getRawState();
  const entry = {
    id: crypto.randomUUID(),
    full_name: String(full_name).trim(),
    phone: String(phone).trim(),
    email: String(email).trim(),
    customer_type: (['Student', 'Business', 'Individual'].includes(customer_type)
      ? customer_type
      : 'Individual') as 'Student' | 'Business' | 'Individual',
    laptop_preference: String(laptop_preference).trim(),
    duration_months: String(duration_months).trim(),
    notes: String(notes).trim(),
    created_at: new Date().toISOString(),
  };
  state.rental_interest.unshift(entry);
  db.addActivity(`Rental interest registered by ${entry.full_name}`, 'Customer');
  res.status(201).json({ interest: entry });
});

app.post('/api/public/contact', (req, res) => {
  const { full_name = '', phone = '', email = '', subject = 'General Enquiry', message = '' } = req.body ?? {};
  const errors = validateContactForm({ full_name, phone, email, message });
  if (Object.keys(errors).length > 0) {
    res.status(400).json({ error: 'Please complete the required fields.', errors });
    return;
  }

  const state = db.getRawState();
  const entry = {
    id: crypto.randomUUID(),
    full_name: String(full_name).trim(),
    phone: String(phone).trim(),
    email: String(email).trim(),
    subject: String(subject).trim() || 'General Enquiry',
    message: String(message).trim(),
    status: 'Unread' as const,
    created_at: new Date().toISOString(),
  };
  state.contact_messages.unshift(entry);
  db.addActivity(`Contact message from ${entry.full_name}`, 'Customer');
  res.status(201).json({ contact: entry });
});

// ---------- AUTHENTICATION ENDPOINTS (NO PUBLIC ADMIN REGISTRATION) ----------

app.get('/api/auth/session', (req, res) => {
  const session = extractSessionFromReq(req);
  if (!session) {
    res.json({ authenticated: false, user: null });
    return;
  }
  const state = db.getRawState();
  const profile = state.profiles.find((p) => p.id === session.uid);
  const role = db.getUserRole(session.uid);
  if (!profile || role !== 'admin') {
    clearSessionCookie(res);
    res.json({ authenticated: false, user: null });
    return;
  }
  res.json({
    authenticated: true,
    user: {
      id: profile.id,
      email: profile.email,
      full_name: profile.full_name,
      role,
      mfa_enabled: profile.mfa_enabled,
      expires_at: session.exp,
    },
  });
});

app.post('/api/auth/login', authRateLimit('login'), (req, res) => {
  const { email = '', password = '' } = req.body ?? {};
  const normalizedEmail = String(email).trim().toLowerCase();
  const state = db.getRawState();
  const profile = state.profiles.find((p) => p.email.toLowerCase() === normalizedEmail);

  if (!profile || !verifyPassword(String(password), profile.password_hash, profile.password_salt)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const role = db.getUserRole(profile.id);
  if (role !== 'admin') {
    res.status(403).json({ error: 'Access denied: Administrator privileges required.' });
    return;
  }

  if (profile.mfa_enabled) {
    const code = String(crypto.randomInt(100000, 999999));
    profile.pending_mfa_code = code;
    profile.pending_mfa_expires_at = Date.now() + 5 * 60 * 1000;
    db.save();
    console.info(`[Admin MFA] 6-digit verification code for ${profile.email}: ${code}`);
    res.json({
      mfaRequired: true,
      email: profile.email,
      message: 'Two-step verification code generated. Enter the 6-digit code to finish signing in.',
    });
    return;
  }

  const token = signSessionToken({
    uid: profile.id,
    email: profile.email,
    role: 'admin',
    exp: Date.now() + SESSION_TTL_MS,
  });
  setSessionCookie(res, token);
  db.addActivity('Administrator signed in', profile.email);
  res.json({
    authenticated: true,
    user: {
      id: profile.id,
      email: profile.email,
      full_name: profile.full_name,
      role: 'admin',
      mfa_enabled: profile.mfa_enabled,
    },
  });
});

app.post('/api/auth/mfa-verify', authRateLimit('mfa-verify'), (req, res) => {
  const { email = '', code = '' } = req.body ?? {};
  const state = db.getRawState();
  const profile = state.profiles.find((p) => p.email.toLowerCase() === String(email).trim().toLowerCase());

  if (
    !profile ||
    !profile.pending_mfa_code ||
    !profile.pending_mfa_expires_at ||
    Date.now() > profile.pending_mfa_expires_at ||
    profile.pending_mfa_code !== String(code).trim()
  ) {
    res.status(401).json({ error: 'Invalid or expired verification code.' });
    return;
  }

  profile.pending_mfa_code = null;
  profile.pending_mfa_expires_at = null;
  db.save();

  const token = signSessionToken({
    uid: profile.id,
    email: profile.email,
    role: 'admin',
    exp: Date.now() + SESSION_TTL_MS,
  });
  setSessionCookie(res, token);
  db.addActivity('Administrator completed MFA sign-in', profile.email);
  res.json({
    authenticated: true,
    user: {
      id: profile.id,
      email: profile.email,
      full_name: profile.full_name,
      role: 'admin',
      mfa_enabled: profile.mfa_enabled,
    },
  });
});

app.post('/api/auth/logout', (req, res) => {
  const session = extractSessionFromReq(req);
  if (session) {
    db.addActivity('Administrator signed out', session.email);
  }
  clearSessionCookie(res);
  res.json({ ok: true });
});

app.post('/api/auth/recover-request', authRateLimit('recover-request'), (req, res) => {
  const { email = '' } = req.body ?? {};
  const state = db.getRawState();
  const profile = state.profiles.find((p) => p.email.toLowerCase() === String(email).trim().toLowerCase());
  if (profile) {
    const recoveryCode = String(crypto.randomInt(100000, 999999));
    profile.recovery_code = recoveryCode;
    profile.recovery_expires_at = Date.now() + 15 * 60 * 1000;
    db.save();
    console.info(`[Admin Recovery] Password reset code for ${profile.email}: ${recoveryCode}`);
  }
  res.json({
    ok: true,
    message: 'If this administrator email is registered, a 6-digit recovery code has been issued to the server log.',
  });
});

app.post('/api/auth/recover-reset', authRateLimit('recover-reset'), (req, res) => {
  const { email = '', recovery_code = '', new_password = '' } = req.body ?? {};
  if (String(new_password).length < 8) {
    res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    return;
  }
  const state = db.getRawState();
  const profile = state.profiles.find((p) => p.email.toLowerCase() === String(email).trim().toLowerCase());
  if (
    !profile ||
    !profile.recovery_code ||
    !profile.recovery_expires_at ||
    Date.now() > profile.recovery_expires_at ||
    profile.recovery_code !== String(recovery_code).trim()
  ) {
    res.status(400).json({ error: 'Invalid or expired recovery code.' });
    return;
  }
  const { hash, salt } = hashPassword(String(new_password));
  profile.password_hash = hash;
  profile.password_salt = salt;
  profile.recovery_code = null;
  profile.recovery_expires_at = null;
  profile.updated_at = new Date().toISOString();
  db.addActivity('Administrator password reset completed', profile.email);
  res.json({ ok: true, message: 'Password updated successfully. You may now sign in.' });
});

// ---------- PROTECTED ADMIN ENDPOINTS ----------

const requireAdmin = createRoleGuard((uid) => db.getUserRole(uid));

app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const state = db.getRawState();
  res.json({
    stats: db.getAdminStats(),
    laptops: db.getAllLaptopsAdmin(),
    accessories: db.getAllAccessoriesAdmin(),
    brands: state.brands,
    categories: state.categories,
    repairs: state.repair_requests.map((r) => db.hydrateRepair(r)),
    rentalInterest: state.rental_interest,
    contactMessages: state.contact_messages,
    reviews: state.reviews,
    banners: state.banners,
    settings: state.site_settings,
    activities: state.activity_log,
  });
});

app.post('/api/admin/upload', requireAdmin, async (req, res) => {
  try {
    const { dataUrl = '', folder = 'catalog' } = req.body ?? {};
    const url = await saveBase64Image(String(dataUrl), String(folder).replace(/[^a-z0-9]/gi, ''));
    res.json({ url });
  } catch (err: unknown) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Upload failed.' });
  }
});

app.post('/api/admin/security/mfa', requireAdmin, (req: AuthenticatedRequest, res) => {
  const { enabled } = req.body ?? {};
  const state = db.getRawState();
  const profile = state.profiles.find((p) => p.id === req.adminUser?.uid);
  if (!profile) {
    res.status(404).json({ error: 'Admin profile not found.' });
    return;
  }
  profile.mfa_enabled = Boolean(enabled);
  profile.updated_at = new Date().toISOString();
  db.addActivity(`${profile.mfa_enabled ? 'Enabled' : 'Disabled'} two-step MFA`, profile.email);
  res.json({ mfa_enabled: profile.mfa_enabled });
});

// Laptops CRUD
app.post('/api/admin/laptops', requireAdmin, (req: AuthenticatedRequest, res) => {
  const saved = db.upsertProduct(req.body ?? {}, req.adminUser?.email || 'Admin');
  broadcastUpdate('catalog-updated');
  res.status(201).json({ laptop: saved });
});

app.put('/api/admin/laptops/:id', requireAdmin, (req: AuthenticatedRequest, res) => {
  const saved = db.upsertProduct({ ...(req.body ?? {}), id: req.params.id }, req.adminUser?.email || 'Admin');
  broadcastUpdate('catalog-updated');
  res.json({ laptop: saved });
});

app.delete('/api/admin/laptops/:id', requireAdmin, (req: AuthenticatedRequest, res) => {
  const deleted = db.deleteProduct(req.params.id, req.adminUser?.email || 'Admin');
  if (!deleted) {
    res.status(404).json({ error: 'Laptop not found.' });
    return;
  }
  broadcastUpdate('catalog-updated');
  res.json({ ok: true });
});

// Accessories CRUD
app.post('/api/admin/accessories', requireAdmin, (req: AuthenticatedRequest, res) => {
  const saved = db.upsertAccessory(req.body ?? {}, req.adminUser?.email || 'Admin');
  broadcastUpdate('catalog-updated');
  res.status(201).json({ accessory: saved });
});

app.put('/api/admin/accessories/:id', requireAdmin, (req: AuthenticatedRequest, res) => {
  const saved = db.upsertAccessory({ ...(req.body ?? {}), id: req.params.id }, req.adminUser?.email || 'Admin');
  broadcastUpdate('catalog-updated');
  res.json({ accessory: saved });
});

app.delete('/api/admin/accessories/:id', requireAdmin, (req: AuthenticatedRequest, res) => {
  const deleted = db.deleteAccessory(req.params.id, req.adminUser?.email || 'Admin');
  if (!deleted) {
    res.status(404).json({ error: 'Accessory not found.' });
    return;
  }
  broadcastUpdate('catalog-updated');
  res.json({ ok: true });
});

// Repair enquiries management
app.put('/api/admin/repairs/:id', requireAdmin, (req: AuthenticatedRequest, res) => {
  const state = db.getRawState();
  const idx = state.repair_requests.findIndex((r) => r.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Repair enquiry not found.' });
    return;
  }
  const existing = state.repair_requests[idx];
  const { status, internal_notes, estimated_cost, is_archived } = req.body ?? {};
  state.repair_requests[idx] = {
    ...existing,
    status: status ?? existing.status,
    internal_notes: internal_notes !== undefined ? String(internal_notes) : existing.internal_notes,
    estimated_cost: estimated_cost !== undefined ? String(estimated_cost) : existing.estimated_cost,
    is_archived: is_archived !== undefined ? Boolean(is_archived) : existing.is_archived,
    updated_at: new Date().toISOString(),
  };
  db.addActivity(
    `Updated repair ${existing.enquiry_code} to ${state.repair_requests[idx].status}`,
    req.adminUser?.email || 'Admin',
  );
  broadcastUpdate('repairs-updated');
  res.json({ repair: db.hydrateRepair(state.repair_requests[idx]) });
});

// Contact messages status
app.put('/api/admin/contacts/:id', requireAdmin, (req: AuthenticatedRequest, res) => {
  const state = db.getRawState();
  const idx = state.contact_messages.findIndex((c) => c.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Message not found.' });
    return;
  }
  const { status } = req.body ?? {};
  if (status) {
    state.contact_messages[idx].status = status;
    db.addActivity(`Marked contact message as ${status}`, req.adminUser?.email || 'Admin');
  }
  res.json({ contact: state.contact_messages[idx] });
});

// Categories management
app.post('/api/admin/categories', requireAdmin, (req: AuthenticatedRequest, res) => {
  const { name = '', type = 'accessory', description = '' } = req.body ?? {};
  if (!String(name).trim()) {
    res.status(400).json({ error: 'Category name is required.' });
    return;
  }
  const state = db.getRawState();
  const slug = String(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const cat = {
    id: crypto.randomUUID(),
    name: String(name).trim(),
    slug,
    type: type === 'laptop' ? ('laptop' as const) : ('accessory' as const),
    description: String(description).trim(),
    sort_order: state.categories.length + 1,
    is_active: true,
  };
  state.categories.push(cat);
  db.addActivity(`Added category ${cat.name}`, req.adminUser?.email || 'Admin');
  broadcastUpdate('catalog-updated');
  res.status(201).json({ category: cat });
});

// Reviews management
app.post('/api/admin/reviews', requireAdmin, (req: AuthenticatedRequest, res) => {
  const { customer_name = '', role_or_org = '', rating = 5, before_context = '', outcome_quote = '', is_published = true } =
    req.body ?? {};
  const state = db.getRawState();
  const review = {
    id: crypto.randomUUID(),
    customer_name: String(customer_name).trim(),
    role_or_org: String(role_or_org).trim(),
    rating: Math.min(5, Math.max(1, Number(rating) || 5)),
    before_context: String(before_context).trim(),
    outcome_quote: String(outcome_quote).trim(),
    is_published: Boolean(is_published),
    created_at: new Date().toISOString(),
  };
  state.reviews.unshift(review);
  db.addActivity(`Added customer testimonial from ${review.customer_name}`, req.adminUser?.email || 'Admin');
  broadcastUpdate('settings-updated');
  res.status(201).json({ review });
});

app.delete('/api/admin/reviews/:id', requireAdmin, (req: AuthenticatedRequest, res) => {
  const state = db.getRawState();
  state.reviews = state.reviews.filter((r) => r.id !== req.params.id);
  db.addActivity('Removed customer review', req.adminUser?.email || 'Admin');
  broadcastUpdate('settings-updated');
  res.json({ ok: true });
});

// Banners management
app.put('/api/admin/banners/:id', requireAdmin, (req: AuthenticatedRequest, res) => {
  const state = db.getRawState();
  const idx = state.banners.findIndex((b) => b.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Banner not found.' });
    return;
  }
  state.banners[idx] = { ...state.banners[idx], ...(req.body ?? {}), id: req.params.id };
  db.addActivity(`Updated banner "${state.banners[idx].title}"`, req.adminUser?.email || 'Admin');
  broadcastUpdate('settings-updated');
  res.json({ banner: state.banners[idx] });
});

// Site settings & policies update
app.put('/api/admin/settings', requireAdmin, (req: AuthenticatedRequest, res) => {
  const state = db.getRawState();
  const incoming = req.body ?? {};
  state.site_settings = {
    ...state.site_settings,
    ...incoming,
    social_links: {
      ...state.site_settings.social_links,
      ...(incoming.social_links ?? {}),
    },
    business_hours: {
      ...state.site_settings.business_hours,
      ...(incoming.business_hours ?? {}),
    },
    policies: {
      ...state.site_settings.policies,
      ...(incoming.policies ?? {}),
    },
    updated_at: new Date().toISOString(),
  };
  db.addActivity('Updated website content & business settings', req.adminUser?.email || 'Admin');
  broadcastUpdate('settings-updated');
  res.json({ settings: state.site_settings });
});

// ---------- SEO: SITEMAP.XML & ROBOTS.TXT ----------

app.get('/robots.txt', (req, res) => {
  const origin = process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
    ? process.env.APP_URL.replace(/\/$/, '')
    : `${req.protocol}://${req.get('host')}`;
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${origin}/sitemap.xml\n`);
});

app.get('/sitemap.xml', (req, res) => {
  const origin = process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
    ? process.env.APP_URL.replace(/\/$/, '')
    : `${req.protocol}://${req.get('host')}`;
  const bundle = db.getPublicCatalogBundle();

  const urls: Array<{ loc: string; lastmod?: string }> = [
    { loc: `${origin}/` },
    { loc: `${origin}/laptops` },
    { loc: `${origin}/accessories` },
    { loc: `${origin}/repair` },
    { loc: `${origin}/rent` },
    { loc: `${origin}/about` },
    { loc: `${origin}/contact` },
    { loc: `${origin}/faq` },
    { loc: `${origin}/privacy-policy` },
    { loc: `${origin}/terms-and-conditions` },
    { loc: `${origin}/warranty-policy` },
    { loc: `${origin}/return-and-refund-policy` },
    { loc: `${origin}/shipping-policy` },
    ...bundle.brands.map((b) => ({ loc: `${origin}/laptops/brand/${b.slug}` })),
    ...bundle.categories
      .filter((c) => c.type === 'laptop')
      .map((c) => ({ loc: `${origin}/laptops/category/${c.slug}` })),
    ...bundle.laptops.map((l) => ({ loc: `${origin}/laptops/${l.slug}`, lastmod: l.updated_at.slice(0, 10) })),
    ...bundle.accessories.map((a) => ({ loc: `${origin}/accessories/${a.slug}`, lastmod: a.updated_at.slice(0, 10) })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) =>
      `  <url>\n    <loc>${u.loc}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ''}\n  </url>`,
  )
  .join('\n')}
</urlset>`;

  res.type('application/xml').send(xml);
});

// ---------- VITE / PRODUCTION SPA SERVING ----------

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  await db.init();

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve('dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Bharat Tech Solutions server running on http://0.0.0.0:${PORT}`);
  });
}

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    db.flush().finally(() => process.exit(0));
  });
}

startServer().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});

