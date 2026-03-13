import { Pool, QueryResultRow } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

export async function query<T extends QueryResultRow = Record<string, unknown>>(
  text: string,
  params?: unknown[]
) {
  const client = await pool.connect();
  try {
    const result = await client.query<T>(text, params);
    return result;
  } finally {
    client.release();
  }
}

/* Creates the table on first use */
export async function initDB() {
  await query(`
    CREATE TABLE IF NOT EXISTS grocery_items (
      id          SERIAL PRIMARY KEY,
      name        TEXT        NOT NULL,
      category    TEXT        NOT NULL DEFAULT '',
      quantity    INTEGER     NOT NULL DEFAULT 0,
      min_quantity INTEGER    NOT NULL DEFAULT 2,
      unit        TEXT        NOT NULL DEFAULT 'kg',
      emoji       TEXT        NOT NULL DEFAULT '🍚',
      color       TEXT        NOT NULL DEFAULT 'bg-yellow-100',
      created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}
