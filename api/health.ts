import pg from 'pg';

export async function GET(): Promise<Response> {
  const connectionString = process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL;
  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;

  if (!connectionString || !supabaseUrl) {
    return Response.json(
      { ok: false, error: 'Database environment variables are not configured' },
      { status: 500 }
    );
  }

  const parsed = new URL(connectionString);
  parsed.searchParams.delete('sslmode');

  const client = new pg.Client({
    connectionString: parsed.toString(),
    ssl: { rejectUnauthorized: false },
  });

  try {
    await client.connect();
    await client.query('SELECT 1');
    return Response.json({
      ok: true,
      database: 'connected',
      provider: 'supabase-postgres',
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Database connection error';
    return Response.json({ ok: false, error: message }, { status: 500 });
  } finally {
    await client.end().catch(() => {});
  }
}
