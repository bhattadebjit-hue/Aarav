import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface RsvpEntry {
  id: string;
  guestName: string;
  guestCount: number;
  attending: 'yes' | 'no';
  createdAt: string;
}

interface PhotoSlot {
  slotId: string;
  label: string;
  caption: string;
  imageUrl: string | null;
  updatedAt: string | null;
}

interface StoreData {
  rsvps: RsvpEntry[];
  photos: Record<string, PhotoSlot>;
}

const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_PATH = path.resolve(DATA_DIR, 'invitation-store.json');

const DEFAULT_PHOTO_SLOTS: Record<string, PhotoSlot> = {
  hero: {
    slotId: 'hero',
    label: "Aarav's Portrait",
    caption: 'Little Aarav at Six Months',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-12-01_at_9.27.23_PM__1__94b5252e.jpeg',
    updatedAt: null,
  },
  gallery_1: {
    slotId: 'gallery_1',
    label: 'Morning Sunshine',
    caption: 'Sweet Smiles & Golden Bangles',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-12-01_at_9.27.23_PM__1__94b5252e.jpeg',
    updatedAt: null,
  },
  gallery_2: {
    slotId: 'gallery_2',
    label: 'Playful Moments',
    caption: 'Discovering Tiny Toes',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-12-01_at_9.27.22_PM__3__933c2cdd.jpeg',
    updatedAt: null,
  },
  gallery_3: {
    slotId: 'gallery_3',
    label: 'Curious Eyes',
    caption: 'Sitting Up & Exploring',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-12-01_at_9.27.22_PM__2__e88b18d8.jpeg',
    updatedAt: null,
  },
  gallery_4: {
    slotId: 'gallery_4',
    label: 'Garden Swing',
    caption: 'Held Gently in Love',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-12-01_at_9.27.22_PM__1__5e72da16.jpeg',
    updatedAt: null,
  },
  gallery_5: {
    slotId: 'gallery_5',
    label: 'Little Explorer',
    caption: 'Joyful Afternoon in the Park',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-12-01_at_9.27.22_PM_fe532507.jpeg',
    updatedAt: null,
  },
  gallery_6: {
    slotId: 'gallery_6',
    label: 'Mukhebhaat Memories',
    caption: 'Upload a Ceremony Moment',
    imageUrl: null,
    updatedAt: null,
  },
};

async function ensureStorage(): Promise<void> {
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  try {
    await fs.access(STORE_PATH);
  } catch {
    const initial: StoreData = {
      rsvps: [],
      photos: DEFAULT_PHOTO_SLOTS,
    };
    await fs.writeFile(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
  }
}

async function readStore(): Promise<StoreData> {
  await ensureStorage();
  const raw = await fs.readFile(STORE_PATH, 'utf8');
  const parsed = JSON.parse(raw) as Partial<StoreData>;
  const mergedPhotos: Record<string, PhotoSlot> = { ...DEFAULT_PHOTO_SLOTS };
  for (const [key, value] of Object.entries(parsed.photos || {})) {
    if (value && (value.imageUrl !== null || value.updatedAt !== null)) {
      mergedPhotos[key] = value;
    }
  }
  return {
    rsvps: Array.isArray(parsed.rsvps) ? parsed.rsvps : [],
    photos: mergedPhotos,
  };
}

async function writeStore(data: StoreData): Promise<void> {
  await ensureStorage();
  await fs.writeFile(STORE_PATH, JSON.stringify(data, null, 2), 'utf8');
}

function summarizeRsvps(rsvps: RsvpEntry[]) {
  const attendingEntries = rsvps.filter((r) => r.attending === 'yes');
  const totalGuests = attendingEntries.reduce((sum, r) => sum + r.guestCount, 0);
  return {
    totalResponses: rsvps.length,
    attendingFamilies: attendingEntries.length,
    declinedFamilies: rsvps.length - attendingEntries.length,
    totalGuests,
  };
}

async function startServer() {
  await ensureStorage();

  const app = express();
  app.use(express.json({ limit: '12mb' }));
  app.use('/uploads', express.static(UPLOADS_DIR));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/api/rsvps', async (_req: Request, res: Response) => {
    try {
      const store = await readStore();
      res.json({
        rsvps: store.rsvps,
        summary: summarizeRsvps(store.rsvps),
      });
    } catch (err) {
      console.error('Failed to read RSVPs:', err);
      res.status(500).json({ error: 'Unable to load RSVP responses right now.' });
    }
  });

  app.post('/api/rsvps', async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        guestName?: unknown;
        guestCount?: unknown;
        attending?: unknown;
      };

      const guestName = typeof body.guestName === 'string' ? body.guestName.trim() : '';
      const attending = body.attending === 'yes' || body.attending === 'no' ? body.attending : null;
      const rawCount = Number(body.guestCount);

      if (!guestName || guestName.length < 2 || guestName.length > 120) {
        res.status(400).json({ error: 'Please enter a valid guest name (2 to 120 characters).' });
        return;
      }

      if (!attending) {
        res.status(400).json({ error: 'Please indicate whether you will attend (Yes or No).' });
        return;
      }

      const guestCount =
        attending === 'no'
          ? 0
          : Number.isInteger(rawCount) && rawCount >= 1 && rawCount <= 20
            ? rawCount
            : NaN;

      if (Number.isNaN(guestCount)) {
        res.status(400).json({ error: 'Number of guests must be between 1 and 20.' });
        return;
      }

      const entry: RsvpEntry = {
        id: `rsvp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        guestName,
        guestCount,
        attending,
        createdAt: new Date().toISOString(),
      };

      const store = await readStore();
      store.rsvps.unshift(entry);
      await writeStore(store);

      res.status(201).json({
        entry,
        summary: summarizeRsvps(store.rsvps),
      });
    } catch (err) {
      console.error('Failed to save RSVP:', err);
      res.status(500).json({ error: 'Unable to save your RSVP right now. Please try again.' });
    }
  });

  app.get('/api/photos', async (_req: Request, res: Response) => {
    try {
      const store = await readStore();
      res.json({ photos: store.photos });
    } catch (err) {
      console.error('Failed to load photo slots:', err);
      res.status(500).json({ error: 'Unable to load photographs.' });
    }
  });

  app.post('/api/photos', async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        slotId?: unknown;
        imageDataUrl?: unknown;
        caption?: unknown;
      };

      const slotId = typeof body.slotId === 'string' ? body.slotId : '';
      if (!slotId || !(slotId in DEFAULT_PHOTO_SLOTS)) {
        res.status(400).json({ error: 'Invalid photo slot identifier.' });
        return;
      }

      const store = await readStore();
      const existing = store.photos[slotId] || DEFAULT_PHOTO_SLOTS[slotId];
      const caption =
        typeof body.caption === 'string' && body.caption.trim().length > 0
          ? body.caption.trim().slice(0, 80)
          : existing.caption;

      let imageUrl = existing.imageUrl;

      if (typeof body.imageDataUrl === 'string' && body.imageDataUrl.length > 0) {
        const match = body.imageDataUrl.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,(.+)$/i);
        if (!match) {
          res.status(400).json({ error: 'Please upload a valid PNG, JPEG, or WebP image.' });
          return;
        }
        const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
        const buffer = Buffer.from(match[2], 'base64');
        if (buffer.byteLength > 8 * 1024 * 1024) {
          res.status(400).json({ error: 'Image size must be under 8 MB.' });
          return;
        }
        const filename = `${slotId}-${Date.now()}.${ext}`;
        await fs.writeFile(path.join(UPLOADS_DIR, filename), buffer);
        imageUrl = `/uploads/${filename}`;
      }

      const updated: PhotoSlot = {
        ...existing,
        caption,
        imageUrl,
        updatedAt: new Date().toISOString(),
      };

      store.photos[slotId] = updated;
      await writeStore(store);

      res.json({ slot: updated, photos: store.photos });
    } catch (err) {
      console.error('Failed to upload photograph:', err);
      res.status(500).json({ error: 'Unable to save photograph right now.' });
    }
  });

  app.delete('/api/photos/:slotId', async (req: Request, res: Response) => {
    try {
      const slotId = req.params.slotId;
      if (!slotId || !(slotId in DEFAULT_PHOTO_SLOTS)) {
        res.status(400).json({ error: 'Invalid photo slot.' });
        return;
      }
      const store = await readStore();
      store.photos[slotId] = {
        ...DEFAULT_PHOTO_SLOTS[slotId],
        imageUrl: null,
        updatedAt: new Date().toISOString(),
      };
      await writeStore(store);
      res.json({ photos: store.photos });
    } catch (err) {
      console.error('Failed to clear photograph:', err);
      res.status(500).json({ error: 'Unable to remove photograph.' });
    }
  });

  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
