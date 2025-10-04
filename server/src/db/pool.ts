import { Pool } from 'pg';
import { config } from '../config/env';

export const pool = new Pool({
  host: config.pg.host,
  port: config.pg.port,
  database: config.pg.database,
  user: config.pg.user,
  password: config.pg.password,
  ssl: config.pg.ssl as any
});

export async function runQuery<T = unknown>(text: string, params?: any[]): Promise<{ rows: T[] }>
{
  return pool.query<T>(text, params);
}
