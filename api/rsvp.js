import { neon } from '@neondatabase/serverless';

const ALLOWED_STATUSES = new Set(['سأحضر بكل سرور', 'أعتذر عن الحضور']);

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (!process.env.DATABASE_URL) {
    return res.status(500).json({ error: 'DATABASE_URL is not configured' });
  }

  const sql = neon(process.env.DATABASE_URL);

  try {
    if (req.method === 'GET') {
      const items = await sql`
        SELECT id, name, status, message, created_at
        FROM rsvps
        ORDER BY created_at DESC
        LIMIT 300
      `;
      return res.status(200).json({ items });
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const name = String(body.name || '').trim().slice(0, 120);
      const rawStatus = String(body.status || '').trim();
      const status = ALLOWED_STATUSES.has(rawStatus) ? rawStatus : 'سأحضر بكل سرور';
      const message = String(body.message || '').trim().slice(0, 600);

      if (!name) {
        return res.status(400).json({ error: 'الاسم مطلوب' });
      }

      const [item] = await sql`
        INSERT INTO rsvps (name, status, message)
        VALUES (${name}, ${status}, ${message})
        RETURNING id, name, status, message, created_at
      `;

      return res.status(201).json({ item });
    }

    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('RSVP API error:', err);
    return res.status(500).json({ error: 'Database error' });
  }
}
