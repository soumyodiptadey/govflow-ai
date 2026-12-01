import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import pg from 'pg';

const cwd = process.cwd();
dotenv.config({ path: path.join(cwd, '.env.local') });

const connectionString =
  process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL;

if (!connectionString) {
  console.error('Missing POSTGRES_URL_NON_POOLING / POSTGRES_URL in .env.local');
  process.exit(1);
}

const sqlPath = path.join(cwd, 'supabase', 'migrations', '001_init.sql');
const sql = fs.readFileSync(sqlPath, 'utf8');

const parsedUrl = new URL(connectionString);
parsedUrl.searchParams.delete('sslmode');

const client = new pg.Client({
  connectionString: parsedUrl.toString(),
  ssl: { rejectUnauthorized: false },
});

try {
  await client.connect();
  await client.query(sql);
  const res = await client.query(`
    select table_name
    from information_schema.tables
    where table_schema = 'public'
      and table_name in ('user_profiles', 'login_events', 'user_applications', 'user_vault_documents')
    order by table_name;
  `);
  console.log('Migration applied. Verified tables:', res.rows.map((r) => r.table_name));
} finally {
  await client.end();
}
