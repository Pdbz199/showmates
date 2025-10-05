import { Router } from 'express';
import { db } from '../firebase.js';

const router = Router();

// Create event
router.post('/', async (req, res) => {
  try {
    const { name, artist, time, address, notes, lat, lng } = req.body || {};

    if (!name) {
      return res.status(400).json({ error: 'name is required' });
    }

    const doc = {
      name,
      artist: artist || null,
      time: time || null,
      address: address || null,
      notes: notes || null,
      lat: typeof lat === 'number' ? lat : null,
      lng: typeof lng === 'number' ? lng : null,
      createdAt: new Date().toISOString(),
    };

    const ref = await db.collection('events').add(doc);
    const saved = { id: ref.id, ...doc };
    return res.status(201).json(saved);
  } catch (err) {
    console.error('Failed to create event', err);
    return res.status(500).json({ error: 'internal_error' });
  }
});

export default router;
