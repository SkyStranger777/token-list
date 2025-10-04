import { Router } from 'express';
import jwt from 'jsonwebtoken';
import passport from 'passport';
import { config } from '../config/env';
import { hashPassword } from '../utils/password';
import { runQuery } from '../db/pool';
import { User } from '../types';

const router = Router();

function signToken(user: User) {
  return jwt.sign({ sub: user.id, email: user.email, role: user.role }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
}

router.post('/register', async (req, res) => {
  const { email, password, displayName } = req.body as { email: string; password: string; displayName?: string };
  if (!email || !password) return res.status(400).json({ message: 'Email and password required' });
  const normalized = email.toLowerCase();
  try {
    const { rows: existing } = await runQuery<User>('SELECT id FROM users WHERE email = $1', [normalized]);
    if (existing[0]) return res.status(409).json({ message: 'Email already exists' });
    const passwordHash = await hashPassword(password);
    const { rows } = await runQuery<User>(
      'INSERT INTO users (email, password_hash, display_name, role, is_active) VALUES ($1, $2, $3, $4, true) RETURNING id, email, password_hash as "passwordHash", display_name as "displayName", google_id as "googleId", role, is_active as "isActive", created_at as "createdAt"',
      [normalized, passwordHash, displayName ?? null, 'observer']
    );
    const user = rows[0];
    const token = signToken(user as any);
    res.json({ token, user: { id: user.id, email: user.email, role: user.role, displayName: user.displayName } });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/login', (req, res, next) => {
  passport.authenticate('local', { session: false }, (err, user: User, info) => {
    if (err) return next(err);
    if (!user) return res.status(401).json({ message: info?.message ?? 'Unauthorized' });
    const token = signToken(user);
    res.json({ token, user: { id: user.id, email: user.email, role: user.role, displayName: user.displayName } });
  })(req, res, next);
});

router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'], session: false }));

router.get('/google/callback', (req, res, next) => {
  passport.authenticate('google', { session: false }, (err, user: User, info) => {
    if (err) return next(err);
    if (!user) return res.redirect((process.env.CLIENT_URL ?? 'http://localhost:5173') + '/login?error=' + encodeURIComponent(info?.message ?? 'Unauthorized'));
    const token = signToken(user);
    const redirectUrl = (process.env.CLIENT_URL ?? 'http://localhost:5173') + '/auth/callback?token=' + token;
    res.redirect(redirectUrl);
  })(req, res, next);
});

export default router;
