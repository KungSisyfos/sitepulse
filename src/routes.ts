import { Router, Request, Response } from 'express';
import { pool } from './db';
import * as z from 'zod';

export const router = Router();

const monitorsSchema = z.object({
  name: z.string().min(3).max(100),
  url: z.url(),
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

router.get(
  '/api/monitors/:id/stats',
  async (req: Request, res: Response) => {}
);
