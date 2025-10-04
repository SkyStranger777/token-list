import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt';
import { Strategy as GoogleStrategy, Profile } from 'passport-google-oauth20';
import { config } from './env';
import { runQuery } from '../db/pool';
import { verifyPassword } from '../utils/password';
import { JwtPayload, User } from '../types';

passport.use(new LocalStrategy({ usernameField: 'email', passwordField: 'password' }, async (email, password, done) => {
  try {
    const { rows } = await runQuery<User>(
      'SELECT id, email, password_hash as "passwordHash", display_name as "displayName", google_id as "googleId", role, is_active as "isActive", created_at as "createdAt"\n       FROM users WHERE email = $1 AND is_active = true',
      [email.toLowerCase()]
    );
    const user = rows[0] as User | undefined;
    if (!user || !user.passwordHash) {
      return done(null, false, { message: 'Invalid credentials' });
    }
    const ok = await verifyPassword(password, user.passwordHash);
    if (!ok) return done(null, false, { message: 'Invalid credentials' });
    return done(null, user);
  } catch (err) {
    return done(err);
  }
}));

passport.use(new JwtStrategy({
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: config.jwtSecret
}, async (payload: JwtPayload, done) => {
  try {
    const { rows } = await runQuery<User>(
      'SELECT id, email, password_hash as "passwordHash", display_name as "displayName", google_id as "googleId", role, is_active as "isActive", created_at as "createdAt"\n       FROM users WHERE id = $1 AND is_active = true',
      [payload.sub]
    );
    const user = rows[0] as User | undefined;
    if (!user) return done(null, false);
    return done(null, user);
  } catch (err) {
    return done(err, false);
  }
}));

passport.use(new GoogleStrategy({
  clientID: config.google.clientId,
  clientSecret: config.google.clientSecret,
  callbackURL: config.google.callbackURL
}, async (accessToken: string, refreshToken: string, profile: Profile, done) => {
  try {
    const email = profile.emails?.[0]?.value?.toLowerCase() ?? '';
    const domain = email.split('@')[1] ?? '';
    if (!email || domain !== config.google.allowedDomain) {
      return done(null, false, { message: 'Unauthorized domain' });
    }
    const googleId = profile.id;
    const displayName = profile.displayName;

    // Only allow users that already exist in DB (same-domain allowlist)
    const { rows } = await runQuery<User>(
      'SELECT id, email, password_hash as "passwordHash", display_name as "displayName", google_id as "googleId", role, is_active as "isActive", created_at as "createdAt"\n       FROM users WHERE email = $1 AND is_active = true',
      [email]
    );
    const existing = rows[0] as User | undefined;
    if (!existing) return done(null, false, { message: 'Not allowed' });

    // If user exists but no googleId, attach it
    if (!existing.googleId) {
      const { rows: updatedRows } = await runQuery<User>(
        'UPDATE users SET google_id = $1, display_name = COALESCE(display_name, $2) WHERE id = $3 RETURNING id, email, password_hash as "passwordHash", display_name as "displayName", google_id as "googleId", role, is_active as "isActive", created_at as "createdAt"',
        [googleId, displayName, existing.id]
      );
      return done(null, updatedRows[0] as User);
    }

    return done(null, existing);
  } catch (err) {
    return done(err as any);
  }
}));

export default passport;
