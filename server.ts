import express, { type Request, type Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import JSZip from 'jszip';
import {
  areMobileNumbersEqual,
  generateRegistrationId,
  isValidRegistrationId,
  validatePhotoDataUrl,
  validateRegistration,
  type RegistrationFormInput,
  type RegistrationRecord,
} from './src/utils/validation.ts';
import {
  computeTrackingSummary,
  createInitialTracking,
  sanitizeCompletedModuleIds,
  type CourseTrackingRecord,
} from './src/utils/tracking.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(__dirname, '.data');
const DATA_FILE = path.resolve(DATA_DIR, 'registrations.json');
const PHP_DIR = path.resolve(__dirname, 'php-portal');

const ALLOWED_PHP_FILES = [
  'index.php',
  'register.php',
  'success.php',
  'styles.css',
  'script.js',
  'README_DEPLOY.md',
] as const;

const PHP_FILE_DESCRIPTIONS: Record<(typeof ALLOWED_PHP_FILES)[number], string> = {
  'index.php': 'HTML5 glassmorphism registration form with floating labels, icons, photo preview, and confirmation modal.',
  'register.php': 'PHP 8+ POST processor with server-side validation, password hashing, safe image upload check, and PRG redirect.',
  'success.php': 'Separate Registration Success page showing applicant profile card, unique ID, Print, and Back to Home.',
  'styles.css': 'Modern blue, purple, and white glassmorphism CSS3 stylesheet with animations and print media rules.',
  'script.js': 'jQuery 3.7.1 client-side validation, live progress bar, photo preview, password meter, and modal controls.',
  'README_DEPLOY.md': 'Step-by-step cloud hosting deployment guide for cPanel, Apache, InfinityFree, Render, and Railway.',
};

interface StoredRegistration extends RegistrationRecord {
  passwordHash: string;
  passwordSalt: string;
  tracking?: CourseTrackingRecord;
}

const registrations = new Map<string, StoredRegistration>();

function loadPersistedRegistrations(): void {
  try {
    if (!fs.existsSync(DATA_FILE)) return;
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      for (const item of parsed) {
        if (item && typeof item.registrationId === 'string' && isValidRegistrationId(item.registrationId)) {
          registrations.set(item.registrationId, item as StoredRegistration);
        }
      }
    }
  } catch (err) {
    console.warn('Could not load saved registrations:', err);
  }
}

function persistRegistrations(): void {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const list = Array.from(registrations.values());
    fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Could not persist registrations:', err);
  }
}

function sanitizeRecord(stored: StoredRegistration): RegistrationRecord {
  const { passwordHash: _hash, passwordSalt: _salt, tracking: _tracking, ...publicRecord } = stored;
  return publicRecord;
}

function getOrInitTracking(stored: StoredRegistration): CourseTrackingRecord {
  if (!stored.tracking) {
    stored.tracking = createInitialTracking(new Date(stored.submittedAt || Date.now()));
  } else {
    stored.tracking = {
      completedModuleIds: sanitizeCompletedModuleIds(stored.course, stored.tracking.completedModuleIds),
      notes: typeof stored.tracking.notes === 'string' ? stored.tracking.notes.slice(0, 500) : '',
      lastUpdatedAt:
        typeof stored.tracking.lastUpdatedAt === 'string'
          ? stored.tracking.lastUpdatedAt
          : stored.submittedAt,
    };
  }
  return stored.tracking;
}

function asTrimmedString(value: unknown, maxLen = 500): string {
  return typeof value === 'string' ? value.trim().slice(0, maxLen) : '';
}

function asRawString(value: unknown, maxLen = 3_500_000): string {
  return typeof value === 'string' ? value.slice(0, maxLen) : '';
}

function resolveAllowedPhpFile(name: string): string | null {
  if (!ALLOWED_PHP_FILES.includes(name as (typeof ALLOWED_PHP_FILES)[number])) {
    return null;
  }
  const resolved = path.resolve(PHP_DIR, name);
  if (!resolved.startsWith(PHP_DIR + path.sep)) {
    return null;
  }
  return resolved;
}

loadPersistedRegistrations();

async function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '4mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/register', (req: Request, res: Response) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};

    const input: RegistrationFormInput = {
      fullName: asTrimmedString(body.fullName, 120),
      dob: asTrimmedString(body.dob, 20),
      gender: asTrimmedString(body.gender, 20),
      email: asTrimmedString(body.email, 180),
      mobile: asTrimmedString(body.mobile, 30),
      address: asTrimmedString(body.address, 280),
      city: asTrimmedString(body.city, 100),
      state: asTrimmedString(body.state, 100),
      pinCode: asTrimmedString(body.pinCode, 12),
      qualification: asTrimmedString(body.qualification, 120),
      course: asTrimmedString(body.course, 140),
      password: asRawString(body.password, 200),
      confirmPassword: asRawString(body.confirmPassword, 200),
      photoDataUrl: asRawString(body.photoDataUrl, 3_500_000).trim(),
      photoName: asTrimmedString(body.photoName, 120).replace(/[^A-Za-z0-9._-]/g, '_'),
    };

    const errors = validateRegistration(input, { requirePhoto: false });
    if (input.photoDataUrl) {
      const photoError = validatePhotoDataUrl(input.photoDataUrl);
      if (photoError) {
        errors.photoDataUrl = photoError;
      }
    }

    if (Object.keys(errors).length > 0) {
      res.status(400).json({
        error: 'Please review the highlighted fields and try again.',
        errors,
      });
      return;
    }

    // Reject duplicate email or mobile number so repeated registrations are not saved again
    const normalizedEmail = input.email.toLowerCase().trim();
    for (const existing of registrations.values()) {
      if (existing.email.toLowerCase().trim() === normalizedEmail) {
        res.status(409).json({
          code: 'DUPLICATE_REGISTRATION',
          field: 'email',
          error:
            'This email address is already registered. Please sign in to view your saved application instead of registering again.',
          errors: {
            email: 'Already registered. Sign in with this email to open your saved application.',
          },
        });
        return;
      }
      if (areMobileNumbersEqual(existing.mobile, input.mobile)) {
        res.status(409).json({
          code: 'DUPLICATE_REGISTRATION',
          field: 'mobile',
          error:
            'This mobile number is already registered. Please sign in with your registered email to view your saved application.',
          errors: {
            mobile: 'Already registered. Sign in to view your saved application.',
          },
        });
        return;
      }
    }

    const now = new Date();
    let registrationId = generateRegistrationId(now, crypto.randomBytes(4).toString('hex'));
    while (registrations.has(registrationId)) {
      registrationId = generateRegistrationId(now, crypto.randomBytes(4).toString('hex'));
    }

    // Hash password with random salt using scrypt; never store or return plaintext password
    const passwordSalt = crypto.randomBytes(16).toString('hex');
    const passwordHash = crypto.scryptSync(input.password, passwordSalt, 64).toString('hex');

    const stored: StoredRegistration = {
      registrationId,
      fullName: input.fullName,
      dob: input.dob,
      gender: input.gender,
      email: input.email.toLowerCase(),
      mobile: input.mobile,
      address: input.address,
      city: input.city,
      state: input.state,
      pinCode: input.pinCode,
      qualification: input.qualification,
      course: input.course,
      photoDataUrl: input.photoDataUrl,
      photoName: input.photoName,
      submittedAt: now.toISOString(),
      passwordProtected: true,
      passwordHash,
      passwordSalt,
      tracking: createInitialTracking(now),
    };

    registrations.set(registrationId, stored);
    persistRegistrations();

    res.status(201).json({
      message: 'Registration Completed Successfully!',
      registration: sanitizeRecord(stored),
    });
  });

  app.post('/api/login', (req: Request, res: Response) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const email = asTrimmedString(body.email, 180).toLowerCase();
    const password = asRawString(body.password, 200);

    if (!email || !password) {
      res.status(400).json({ error: 'Please enter both your email address and password.' });
      return;
    }

    let matched: StoredRegistration | null = null;
    for (const existing of registrations.values()) {
      if (existing.email.toLowerCase().trim() === email) {
        matched = existing;
        break;
      }
    }

    if (!matched) {
      res.status(401).json({ error: 'Invalid email address or password.' });
      return;
    }

    const computed = crypto.scryptSync(password, matched.passwordSalt, 64);
    const storedBuf = Buffer.from(matched.passwordHash, 'hex');
    if (computed.length !== storedBuf.length || !crypto.timingSafeEqual(computed, storedBuf)) {
      res.status(401).json({ error: 'Invalid email address or password.' });
      return;
    }

    const tracking = getOrInitTracking(matched);
    res.json({
      message: 'Signed in successfully.',
      registration: sanitizeRecord(matched),
      tracking,
      summary: computeTrackingSummary(matched.course, tracking.completedModuleIds),
    });
  });

  app.get('/api/registrations/:id', (req: Request, res: Response) => {
    const id = String(req.params.id ?? '').toUpperCase().trim();
    if (!isValidRegistrationId(id)) {
      res.status(400).json({ error: 'Invalid Registration ID format.' });
      return;
    }

    const stored = registrations.get(id);
    if (!stored) {
      res.status(404).json({ error: 'No registration record found for that ID.' });
      return;
    }

    res.json({ registration: sanitizeRecord(stored) });
  });

  app.get('/api/registrations/:id/tracking', (req: Request, res: Response) => {
    const id = String(req.params.id ?? '').toUpperCase().trim();
    if (!isValidRegistrationId(id)) {
      res.status(400).json({ error: 'Invalid Registration ID format.' });
      return;
    }

    const stored = registrations.get(id);
    if (!stored) {
      res.status(404).json({ error: 'No registration record found for that ID.' });
      return;
    }

    const tracking = getOrInitTracking(stored);
    const summary = computeTrackingSummary(stored.course, tracking.completedModuleIds);

    res.json({
      registration: sanitizeRecord(stored),
      tracking,
      summary,
    });
  });

  app.patch('/api/registrations/:id/tracking', (req: Request, res: Response) => {
    const id = String(req.params.id ?? '').toUpperCase().trim();
    if (!isValidRegistrationId(id)) {
      res.status(400).json({ error: 'Invalid Registration ID format.' });
      return;
    }

    const stored = registrations.get(id);
    if (!stored) {
      res.status(404).json({ error: 'No registration record found for that ID.' });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const existing = getOrInitTracking(stored);

    const nextCompleted =
      body.completedModuleIds !== undefined
        ? sanitizeCompletedModuleIds(stored.course, body.completedModuleIds)
        : existing.completedModuleIds;

    const nextNotes =
      body.notes !== undefined
        ? typeof body.notes === 'string'
          ? body.notes.trim().slice(0, 500)
          : ''
        : existing.notes;

    const updated: CourseTrackingRecord = {
      completedModuleIds: nextCompleted,
      notes: nextNotes,
      lastUpdatedAt: new Date().toISOString(),
    };

    stored.tracking = updated;
    registrations.set(id, stored);
    persistRegistrations();

    res.json({
      registration: sanitizeRecord(stored),
      tracking: updated,
      summary: computeTrackingSummary(stored.course, updated.completedModuleIds),
    });
  });

  app.get('/api/php-bundle', (_req: Request, res: Response) => {
    const files = ALLOWED_PHP_FILES.map((name) => {
      const filePath = resolveAllowedPhpFile(name);
      const exists = filePath ? fs.existsSync(filePath) : false;
      const content = filePath && exists ? fs.readFileSync(filePath, 'utf-8') : '';
      return {
        name,
        description: PHP_FILE_DESCRIPTIONS[name],
        sizeBytes: Buffer.byteLength(content, 'utf-8'),
        content,
      };
    });

    res.json({ files });
  });

  app.get('/api/php-bundle/file/:name', (req: Request, res: Response) => {
    const name = String(req.params.name ?? '');
    const filePath = resolveAllowedPhpFile(name);
    if (!filePath || !fs.existsSync(filePath)) {
      res.status(404).json({ error: 'Requested file not found.' });
      return;
    }

    res.setHeader('Content-Disposition', `attachment; filename="${name}"`);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.send(fs.readFileSync(filePath, 'utf-8'));
  });

  app.get('/api/php-bundle/download', async (_req: Request, res: Response) => {
    try {
      const zip = new JSZip();
      const folder = zip.folder('smart-registration-portal-php');
      if (!folder) {
        res.status(500).json({ error: 'Could not initialize archive.' });
        return;
      }

      for (const name of ALLOWED_PHP_FILES) {
        const filePath = resolveAllowedPhpFile(name);
        if (filePath && fs.existsSync(filePath)) {
          folder.file(name, fs.readFileSync(filePath, 'utf-8'));
        }
      }

      const buffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="smart-registration-portal-php.zip"');
      res.send(buffer);
    } catch (err) {
      console.error('PHP bundle zip error:', err);
      res.status(500).json({ error: 'Failed to build PHP deployment archive.' });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found.' });
        return;
      }
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Smart Registration Portal server running on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
