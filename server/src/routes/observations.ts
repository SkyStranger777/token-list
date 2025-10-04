import { Router } from 'express';
import { requireAuth, requireRole, AuthedRequest } from '../middleware/auth';
import { runQuery } from '../db/pool';
import { User } from '../types';

const router = Router();

// Observations: observers create, teachers can view theirs, admins all
router.get('/', requireAuth, async (req: AuthedRequest, res) => {
  const user = req.user!;
  try {
    if (user.role === 'admin') {
      const { rows } = await runQuery('SELECT * FROM observations ORDER BY observed_at DESC');
      return res.json(rows);
    } else if (user.role === 'observer') {
      const { rows } = await runQuery('SELECT * FROM observations WHERE observer_id = $1 ORDER BY observed_at DESC', [user.sub]);
      return res.json(rows);
    } else {
      const { rows } = await runQuery('SELECT * FROM observations WHERE teacher_id = $1 ORDER BY observed_at DESC', [user.sub]);
      return res.json(rows);
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', requireAuth, requireRole(['observer','admin']), async (req: AuthedRequest, res) => {
  const user = req.user!;
  const { teacherId, notes, rating, observedAt } = req.body as { teacherId: string; notes?: string; rating?: number; observedAt?: string };
  if (!teacherId) return res.status(400).json({ message: 'teacherId required' });
  try {
    const { rows } = await runQuery(
      'INSERT INTO observations (observer_id, teacher_id, notes, rating, observed_at) VALUES ($1,$2,$3,$4,COALESCE($5, NOW())) RETURNING *',
      [user.sub, teacherId, notes ?? null, rating ?? null, observedAt ?? null]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:id', requireAuth, requireRole(['observer','admin']), async (req: AuthedRequest, res) => {
  const user = req.user!;
  const id = req.params.id;
  const { notes, rating } = req.body as { notes?: string; rating?: number };
  try {
    const { rows: existing } = await runQuery<any>('SELECT * FROM observations WHERE id = $1', [id]);
    const obs = existing[0];
    if (!obs) return res.status(404).json({ message: 'Not found' });
    if (user.role !== 'admin' && obs.observer_id !== user.sub) return res.status(403).json({ message: 'Forbidden' });
    const { rows } = await runQuery(
      'UPDATE observations SET notes = COALESCE($1, notes), rating = COALESCE($2, rating) WHERE id = $3 RETURNING *',
      [notes ?? null, rating ?? null, id]
    );
    res.json(rows[0]);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id', requireAuth, requireRole(['observer','admin']), async (req: AuthedRequest, res) => {
  const user = req.user!;
  const id = req.params.id;
  try {
    const { rows: existing } = await runQuery<any>('SELECT * FROM observations WHERE id = $1', [id]);
    const obs = existing[0];
    if (!obs) return res.status(404).json({ message: 'Not found' });
    if (user.role !== 'admin' && obs.observer_id !== user.sub) return res.status(403).json({ message: 'Forbidden' });
    await runQuery('DELETE FROM observations WHERE id = $1', [id]);
    res.status(204).send();
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
