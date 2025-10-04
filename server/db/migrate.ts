import { pool, runQuery } from '../src/db/pool';
import fs from 'fs';
import path from 'path';

async function main() {
  const schemaPath = path.resolve(__dirname, '../sql/schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf-8');
  await runQuery(sql);
}

main()
  .then(() => {
    console.log('Migration completed');
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await pool.end();
  });
