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
    const { rows } = await client.query(`
      select
        (select count(*)::int from public.user_profiles) as users_count,
        (select count(*)::int from public.login_events) as logins_count,
        (select count(*)::int from public.user_applications) as applications_count
    `);
    return Response.json({
      ok: true,
      database: 'connected',
      provider: 'supabase-postgres',
      stats: rows[0] ?? { users_count: 0, logins_count: 0, applications_count: 0 },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Database connection error';
    return Response.json({ ok: false, error: message }, { status: 500 });
  } finally {
    await client.end().catch(() => {});
  }
}
