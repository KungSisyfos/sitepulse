import { Router, Request, Response } from 'express';
import { pool } from './db';
import * as z from 'zod';

export const router = Router();

const monitorsSchema = z.object({
  name: z.string().min(3).max(100),
  url: z.url(),
});

const idSchema = z.object({
  id: z.coerce.number().int().positive(),
});

router.get('/monitors', async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(
      'SELECT * FROM monitors ORDER BY created_at DESC '
    );
    res.send(result.rows);
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ error: "Unexpected server error, couldn't fetch /monitors" });
  }
});

router.post('/monitors', async (req: Request, res: Response) => {
  const parsed = monitorsSchema.safeParse(req.body);

  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    res.status(400).json({ errors: fieldErrors });
    return;
  }

  const { name, url } = parsed.data;

  try {
    const result = await pool.query(
      'INSERT INTO monitors (name, url) VALUES ($1, $2) RETURNING * ',
      [name, url]
    );
    res.status(201).json({
      message: 'Name and URL was added to monitors',
      result: result.rows[0],
    });
  } catch (err) {
    console.error(err);
    if (
      typeof err === 'object' &&
      err !== null &&
      'code' in err &&
      err.code === '23505'
    ) {
      res.status(409).json({ error: 'This URL is already monitored' });
      return;
    }

    console.error(err);
    res.status(500).json({ error: 'Could not save monitor in database' });
  }
});

router.get('/monitors/:id/stats', async (req: Request, res: Response) => {
  const parsedId = idSchema.safeParse(req.params);

  if (!parsedId.success) {
    const { fieldErrors } = z.flattenError(parsedId.error);
    res.status(400).json({ errors: fieldErrors });
    return;
  }

  try {
    const statsResult = await pool.query(
      `SELECT 
        COUNT(*)::int AS total_checks, 
        COUNT(*) FILTER (WHERE is_up = true)::int AS successful_checks, 
        ROUND(AVG(response_time_ms))::int AS avg_response_time_ms 
      FROM checks WHERE monitor_id = $1 
      AND checked_at >= NOW() - INTERVAL '24 hours'`,
      [parsedId.data.id]
    );

    const monitorsResult = await pool.query(
      `SELECT 
        id, name, url
      FROM monitors 
      WHERE id = $1`,
      [parsedId.data.id]
    );

    if (monitorsResult.rows.length === 0) {
      res.status(404).json({ error: 'Monitor not found ' });
      return;
    }

    const { total_checks, successful_checks, avg_response_time_ms } =
      statsResult.rows[0];
    const { id, name, url } = monitorsResult.rows[0];

    const uptimePercentage =
      total_checks === 0
        ? null
        : Math.round((successful_checks / total_checks) * 10000) / 100;

    res.json({
      monitor_id: id,
      name,
      url,
      period: '24h',
      uptime_percentage: uptimePercentage,
      avg_response_time_ms,
      total_checks,
      successful_checks,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Unexpected server error' });
  }
});
