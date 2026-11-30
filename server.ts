import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import express, { type NextFunction, type Request, type Response } from 'express';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const DATA_DIR = path.resolve(__dirname, '.data');
const AUTH_FILE = path.join(DATA_DIR, 'staff-auth.json');
const SESSION_KEY_FILE = path.join(DATA_DIR, 'session.key');
const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

interface StaffAuthRecord {
  username: string;
  passwordSalt: string;
  passwordHash: string;
  recoveryEmail: string;
  resetCodeHash?: string;
  resetCodeExpiresAt?: number;
  updatedAt: string;
}

interface AuthedRequest extends Request {
  staffUsername?: string;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
}

function getSessionSecret(): Buffer {
  const fromEnv = process.env.STAFF_SESSION_SECRET?.trim();
  if (fromEnv && fromEnv.length >= 16) {
    return crypto.createHash('sha256').update(fromEnv).digest();
  }
  ensureDataDir();
  if (fs.existsSync(SESSION_KEY_FILE)) {
    const existingHex = fs.readFileSync(SESSION_KEY_FILE, 'utf8').trim();
    if (existingHex.length === 64) {
      return Buffer.from(existingHex, 'hex');
    }
  }
  const freshKey = crypto.randomBytes(32);
  fs.writeFileSync(SESSION_KEY_FILE, freshKey.toString('hex'), { mode: 0o600 });
  return freshKey;
}

function readAuthRecord(): StaffAuthRecord | null {
  ensureDataDir();
  if (!fs.existsSync(AUTH_FILE)) {
    return null;
  }
  try {
    const raw = fs.readFileSync(AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StaffAuthRecord>;
    if (!parsed || typeof parsed.username !== 'string') {
      return null;
    }
    return {
      username: parsed.username,
      passwordSalt: parsed.passwordSalt ?? '',
      passwordHash: parsed.passwordHash ?? '',
      recoveryEmail: parsed.recoveryEmail ?? '',
      resetCodeHash: parsed.resetCodeHash,
      resetCodeExpiresAt: parsed.resetCodeExpiresAt,
      updatedAt: parsed.updatedAt ?? new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

function writeAuthRecord(record: StaffAuthRecord): void {
  ensureDataDir();
  fs.writeFileSync(AUTH_FILE, JSON.stringify(record, null, 2), { mode: 0o600 });
}

function hashPassword(password: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64);
  return { salt, hash: derived.toString('hex') };
}

function verifyPasswordHash(password: string, salt: string, expectedHex: string): boolean {
  if (!salt || !expectedHex) return false;
  const candidate = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

function timingSafeTextEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signSessionToken(username: string): string {
  const payload = {
    sub: username,
    iat: Date.now(),
    exp: Date.now() + 12 * 60 * 60 * 1000,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${sig}`;
}

function verifySessionToken(token: string): { username: string } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, sig] = parts;
  if (!encodedPayload || !sig) return null;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url');
  if (!timingSafeTextEqual(sig, expectedSig)) return null;
  try {
    const decoded = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as { sub?: string; exp?: number };
    if (!decoded.sub || typeof decoded.exp !== 'number' || decoded.exp < Date.now()) {
      return null;
    }
    return { username: decoded.sub };
  } catch {
    return null;
  }
}

function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

function getEnvCredentials(): { username: string; password: string } | null {
  const envPass = process.env.STAFF_ADMIN_PASSWORD?.trim();
  if (!envPass) return null;
  const envUser = process.env.STAFF_ADMIN_USERNAME?.trim() || 'admin';
  return { username: envUser, password: envPass };
}

function maskEmail(email: string): string {
  const parts = email.split('@');
  if (parts.length !== 2) return '';
  const local = parts[0];
  const domain = parts[1];
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}${'*'.repeat(Math.max(2, local.length - visible.length))}@${domain}`;
}

// Simple per-IP rate limiter for auth endpoints
const attemptsMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(req: Request, keyPrefix: string, maxAttempts = 12): boolean {
  const ip = req.ip || 'unknown';
  const key = `${keyPrefix}:${ip}`;
  const now = Date.now();
  const entry = attemptsMap.get(key);
  if (!entry || entry.resetAt < now) {
    attemptsMap.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return true;
  }
  if (entry.count >= maxAttempts) {
    return false;
  }
  entry.count += 1;
  return true;
}

function requireStaffAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const verified = verifySessionToken(token);
  if (!verified) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  req.staffUsername = verified.username;
  next();
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/staff/status', (_req, res) => {
    const record = readAuthRecord();
    const envCreds = getEnvCredentials();
    const isConfigured = Boolean(
      envCreds || (record && record.passwordHash && record.passwordSalt)
    );
    const activeRecoveryEmail = record?.recoveryEmail || '';
    res.json({
      isConfigured,
      hasSmtp: isSmtpConfigured(),
      hasRecoveryEmail: Boolean(activeRecoveryEmail),
      maskedRecoveryEmail: activeRecoveryEmail ? maskEmail(activeRecoveryEmail) : '',
      envOverrideActive: Boolean(envCreds),
    });
  });

  app.post('/api/staff/setup', (req, res) => {
    if (!checkRateLimit(req, 'setup', 8)) {
      res.status(429).json({ error: 'Too many attempts. Please wait a few minutes.' });
      return;
    }

    const existing = readAuthRecord();
    const envCreds = getEnvCredentials();
    if (envCreds || (existing && existing.passwordHash && existing.passwordSalt)) {
      res.status(409).json({ error: 'Staff credentials are already configured.' });
      return;
    }

    const username = String(req.body?.username ?? '').trim();
    const password = String(req.body?.password ?? '');
    const recoveryEmail = String(req.body?.recoveryEmail ?? '').trim().toLowerCase();

    if (username.length < 3 || username.length > 60) {
      res.status(400).json({ error: 'Username must be between 3 and 60 characters.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be at least 8 characters.' });
      return;
    }
    if (!EMAIL_REGEX.test(recoveryEmail)) {
      res.status(400).json({ error: 'Enter a valid password recovery email address.' });
      return;
    }

    const { salt, hash } = hashPassword(password);
    writeAuthRecord({
      username,
      passwordSalt: salt,
      passwordHash: hash,
      recoveryEmail,
      updatedAt: new Date().toISOString(),
    });

    const token = signSessionToken(username);
    res.status(201).json({ token, username, recoveryEmail });
  });

  app.post('/api/staff/login', (req, res) => {
    if (!checkRateLimit(req, 'login', 12)) {
      res.status(429).json({ error: 'Too many login attempts. Try again in 15 minutes.' });
      return;
    }

    const username = String(req.body?.username ?? '').trim();
    const password = String(req.body?.password ?? '');
    if (!username || !password) {
      res.status(400).json({ error: 'Username and password are required.' });
      return;
    }

    const envCreds = getEnvCredentials();
    const record = readAuthRecord();

    if (envCreds) {
      const userMatch = timingSafeTextEqual(username.toLowerCase(), envCreds.username.toLowerCase());
      const passMatch = timingSafeTextEqual(password, envCreds.password);
      if (userMatch && passMatch) {
        const token = signSessionToken(envCreds.username);
        res.json({ token, username: envCreds.username });
        return;
      }
      res.status(401).json({ error: 'Invalid username or password.' });
      return;
    }

    if (!record || !record.passwordHash || !record.passwordSalt) {
      res.status(400).json({ error: 'Staff credentials have not been set up yet.' });
      return;
    }

    const userMatch = timingSafeTextEqual(username.toLowerCase(), record.username.toLowerCase());
    const passMatch = verifyPasswordHash(password, record.passwordSalt, record.passwordHash);
    if (!userMatch || !passMatch) {
      res.status(401).json({ error: 'Invalid username or password.' });
      return;
    }

    const token = signSessionToken(record.username);
    res.json({ token, username: record.username });
  });

  app.post('/api/staff/forgot-password', async (req, res) => {
    if (!checkRateLimit(req, 'forgot', 6)) {
      res.status(429).json({ error: 'Too many reset requests. Please try again later.' });
      return;
    }

    const identifier = String(req.body?.identifier ?? '').trim().toLowerCase();
    if (!identifier) {
      res.status(400).json({ error: 'Enter your staff username or recovery email.' });
      return;
    }

    const envCreds = getEnvCredentials();
    if (envCreds) {
      res.status(400).json({
        emailDispatched: false,
        error:
          'Password login is currently managed via the STAFF_ADMIN_PASSWORD environment secret. Update it in your hosting secrets panel.',
      });
      return;
    }

    const record = readAuthRecord();
    if (!record || !record.recoveryEmail) {
      res.status(400).json({
        emailDispatched: false,
        error: 'No recovery email is configured yet for this staff portal.',
      });
      return;
    }

    const matchesAccount =
      timingSafeTextEqual(identifier, record.username.toLowerCase()) ||
      timingSafeTextEqual(identifier, record.recoveryEmail.toLowerCase());

    if (!matchesAccount) {
      // Return generic non-enumerating guidance
      res.json({
        ok: true,
        emailDispatched: isSmtpConfigured(),
        message:
          'If your username or email matches our staff security record, a 6-digit reset code has been sent to the registered recovery email.',
      });
      return;
    }

    if (!isSmtpConfigured()) {
      res.status(503).json({
        emailDispatched: false,
        needsSmtpConfig: true,
        error:
          'SMTP email delivery is not configured on the server yet. Set SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASS in your environment secrets to send password reset emails.',
      });
      return;
    }

    const code = String(crypto.randomInt(100000, 1000000));
    const codeHash = crypto.createHash('sha256').update(code).digest('hex');

    writeAuthRecord({
      ...record,
      resetCodeHash: codeHash,
      resetCodeExpiresAt: Date.now() + 15 * 60 * 1000,
    });

    try {
      const portNum = Number(process.env.SMTP_PORT || '587');
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number.isFinite(portNum) ? portNum : 587,
        secure: portNum === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      const fromAddr = process.env.SMTP_FROM || process.env.SMTP_USER;
      await transporter.sendMail({
        from: `"Jill Barham TSS Staff Portal" <${fromAddr}>`,
        to: record.recoveryEmail,
        subject: 'Jill Barham TSS — Staff Dashboard Password Reset Code',
        text: `Hello ${record.username},\n\nYour password reset verification code is: ${code}\n\nThis code expires in 15 minutes. If you did not request a reset, you can safely ignore this email.`,
      });

      res.json({
        ok: true,
        emailDispatched: true,
        message: `A 6-digit password reset code has been emailed to ${maskEmail(record.recoveryEmail)}.`,
      });
    } catch {
      res.status(502).json({
        emailDispatched: false,
        error: 'Failed to send reset email via SMTP. Check your SMTP credentials.',
      });
    }
  });

  app.post('/api/staff/reset-password', (req, res) => {
    if (!checkRateLimit(req, 'reset', 8)) {
      res.status(429).json({ error: 'Too many reset attempts. Please try again later.' });
      return;
    }

    const identifier = String(req.body?.identifier ?? '').trim().toLowerCase();
    const code = String(req.body?.code ?? '').trim();
    const newPassword = String(req.body?.newPassword ?? '');

    if (!identifier || !code || newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({
        error: 'Provide your username/email, the 6-digit code, and a new password (min 8 characters).',
      });
      return;
    }

    const record = readAuthRecord();
    if (!record || !record.resetCodeHash || !record.resetCodeExpiresAt) {
      res.status(400).json({ error: 'Invalid or expired reset code.' });
      return;
    }

    const matchesAccount =
      timingSafeTextEqual(identifier, record.username.toLowerCase()) ||
      timingSafeTextEqual(identifier, record.recoveryEmail.toLowerCase());

    if (!matchesAccount || record.resetCodeExpiresAt < Date.now()) {
      res.status(400).json({ error: 'Invalid or expired reset code.' });
      return;
    }

    const submittedHash = crypto.createHash('sha256').update(code).digest('hex');
    if (!timingSafeTextEqual(submittedHash, record.resetCodeHash)) {
      res.status(400).json({ error: 'Invalid or expired reset code.' });
      return;
    }

    const { salt, hash } = hashPassword(newPassword);
    writeAuthRecord({
      username: record.username,
      passwordSalt: salt,
      passwordHash: hash,
      recoveryEmail: record.recoveryEmail,
      updatedAt: new Date().toISOString(),
    });

    res.json({ ok: true, message: 'Password updated. You may now sign in with your new password.' });
  });

  app.get('/api/staff/security', requireStaffAuth, (req: AuthedRequest, res) => {
    const record = readAuthRecord();
    const envCreds = getEnvCredentials();
    res.json({
      username: envCreds ? envCreds.username : record?.username || req.staffUsername || '',
      recoveryEmail: record?.recoveryEmail || '',
      hasSmtp: isSmtpConfigured(),
      envOverrideActive: Boolean(envCreds),
      updatedAt: record?.updatedAt || null,
    });
  });

  app.patch('/api/staff/security/recovery-email', requireStaffAuth, (req: AuthedRequest, res) => {
    const recoveryEmail = String(req.body?.recoveryEmail ?? '').trim().toLowerCase();
    if (!EMAIL_REGEX.test(recoveryEmail) || recoveryEmail.length > 160) {
      res.status(400).json({ error: 'Please enter a valid recovery email address.' });
      return;
    }

    const existing = readAuthRecord();
    const updated: StaffAuthRecord = {
      username: existing?.username || req.staffUsername || 'admin',
      passwordSalt: existing?.passwordSalt || '',
      passwordHash: existing?.passwordHash || '',
      recoveryEmail,
      updatedAt: new Date().toISOString(),
    };
    writeAuthRecord(updated);
    res.json({ ok: true, recoveryEmail });
  });

  app.patch('/api/staff/security/credentials', requireStaffAuth, (req: AuthedRequest, res) => {
    const envCreds = getEnvCredentials();
    if (envCreds) {
      res.status(400).json({
        error:
          'Credentials are currently locked to STAFF_ADMIN_PASSWORD in environment secrets.',
      });
      return;
    }

    const record = readAuthRecord();
    if (!record || !record.passwordHash || !record.passwordSalt) {
      res.status(400).json({ error: 'Staff record not initialized.' });
      return;
    }

    const currentPassword = String(req.body?.currentPassword ?? '');
    const newUsername = String(req.body?.newUsername ?? record.username).trim();
    const newPassword = String(req.body?.newPassword ?? '');

    if (!verifyPasswordHash(currentPassword, record.passwordSalt, record.passwordHash)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }

    if (newUsername.length < 3 || newUsername.length > 60) {
      res.status(400).json({ error: 'Username must be between 3 and 60 characters.' });
      return;
    }

    let nextSalt = record.passwordSalt;
    let nextHash = record.passwordHash;
    if (newPassword) {
      if (newPassword.length < 8 || newPassword.length > 128) {
        res.status(400).json({ error: 'New password must be at least 8 characters.' });
        return;
      }
      const next = hashPassword(newPassword);
      nextSalt = next.salt;
      nextHash = next.hash;
    }

    writeAuthRecord({
      username: newUsername,
      passwordSalt: nextSalt,
      passwordHash: nextHash,
      recoveryEmail: record.recoveryEmail,
      updatedAt: new Date().toISOString(),
    });

    const token = signSessionToken(newUsername);
    res.json({ ok: true, username: newUsername, token });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Jill Barham TSS server listening on http://0.0.0.0:${PORT}`);
  });
}

void createApp();
