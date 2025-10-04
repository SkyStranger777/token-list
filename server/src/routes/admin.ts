import { Router } from 'express';
import { requireAuth, requireRole, AuthedRequest } from '../middleware/auth';
import { runQuery } from '../db/pool';
import { config } from '../config/env';

const router = Router();

router.get('/users', requireAuth, requireRole(['admin']), async (_req: AuthedRequest, res) => {
  const { rows } = await runQuery('SELECT id, email, role, is_active FROM users ORDER BY email');
  res.json(rows);
});

router.post('/users', requireAuth, requireRole(['admin']), async (req: AuthedRequest, res) => {
  const { email } = req.body as { email: string };
  if (!email) return res.status(400).json({ message: 'email required' });
  const domain = email.split('@')[1] ?? '';
  if (domain !== config.google.allowedDomain) return res.status(400).json({ message: 'Email domain not allowed' });
  const normalized = email.toLowerCase();
  const { rows: existing } = await runQuery('SELECT id FROM users WHERE email = $1', [normalized]);
  if (existing[0]) return res.status(409).json({ message: 'User already exists' });
  const { rows } = await runQuery('INSERT INTO users (email, role, is_active) VALUES ($1, $2, true) RETURNING id, email, role, is_active', [normalized, 'teacher']);
  res.status(201).json(rows[0]);
});

export default router;
