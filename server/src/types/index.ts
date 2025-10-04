export type Role = 'admin' | 'observer' | 'teacher';

export interface User {
  id: string;
  email: string;
  passwordHash: string | null; // null for Google-only users
  displayName: string | null;
  googleId: string | null;
  role: Role;
  isActive: boolean;
  createdAt: string;
}

export interface JwtPayload {
  sub: string; // user id
  email: string;
  role: Role;
}
