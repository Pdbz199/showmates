import { Router } from 'express';
import { db } from '../firebase.js';

const router = Router();

async function geocodeAddress(address) {
  if (!address) return null;
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(address)}`;
    const res = await fetch(url, {
      headers: {
        'Accept-Language': 'en',
        'User-Agent': 'ShowMates-Server/1.0 (+https://example.com)'
      }
    });
    const data = await res.json();
    if (Array.isArray(data) && data.length > 0) {
      const item = data[0];
      const lat = parseFloat(item.lat);
      const lng = parseFloat(item.lon);
      if (Number.isFinite(lat) && Number.isFinite(lng)) return { lat, lng };
    }
  } catch (e) {
    console.error('Geocoding failed', e);
  }
  return null;
}

// Create event
router.post('/', async (req, res) => {
  try {
    const { name, artist, time, address, notes, lat, lng } = req.body || {};

    if (!name) {
      return res.status(400).json({ error: 'name is required' });
    }

    // Prefer geocoding from address when present; otherwise use provided lat/lng
    let coords = null;
    if (address) {
      coords = await geocodeAddress(address);
    }

    const doc = {
      name,
      artist: artist || null,
      time: time || null,
      address: address || null,
      notes: notes || null,
      lat: coords?.lat ?? (typeof lat === 'number' ? lat : null),
      lng: coords?.lng ?? (typeof lng === 'number' ? lng : null),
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

// List events
router.get('/', async (_req, res) => {
  try {
    const snap = await db.collection('events').get();
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return res.status(200).json(items);
  } catch (err) {
    console.error('Failed to fetch events', err);
    return res.status(500).json({ error: 'internal_error' });
  }
});

// Re-geocode one event from its address and update lat/lng
router.post('/:id/regeocode', async (req, res) => {
  try {
    const { id } = req.params;
    const ref = db.collection('events').doc(id);
    const snap = await ref.get();
    if (!snap.exists) return res.status(404).json({ error: 'not_found' });
    const data = snap.data();
    if (!data?.address) return res.status(400).json({ error: 'no_address' });
    const coords = await geocodeAddress(data.address);
    if (!coords) return res.status(502).json({ error: 'geocode_failed' });
    await ref.update({ lat: coords.lat, lng: coords.lng });
    return res.status(200).json({ id, ...data, ...coords });
  } catch (err) {
    console.error('Failed to regeocode event', err);
    return res.status(500).json({ error: 'internal_error' });
  }
});

export default router;
