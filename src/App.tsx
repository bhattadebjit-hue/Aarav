import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Calendar,
  Camera,
  Clock,
  Pause,
  Phone,
  Play,
  Volume2,
  X,
} from 'lucide-react';
import {
  AlpanaCornerOrnament,
  AlpanaLotusDivider,
  ShankhaMotif,
} from './components/AlpanaOrnaments';
import { CountdownTimer } from './components/CountdownTimer';
import { VenueMapSection } from './components/VenueMapSection';
import { PhotoGallerySection, type PhotoSlot } from './components/PhotoGallerySection';
import { ambientMusic } from './utils/bengaliAmbientMusic';

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read the selected image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

const INITIAL_PHOTOS: Record<string, PhotoSlot> = {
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

export default function App() {
  const [photos, setPhotos] = useState<Record<string, PhotoSlot>>(INITIAL_PHOTOS);
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);
  const [heroError, setHeroError] = useState<string | null>(null);
  const [heroFullscreen, setHeroFullscreen] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);

  const heroFileInputRef = useRef<HTMLInputElement | null>(null);

  const fetchPhotos = useCallback(async () => {
    try {
      const res = await fetch('/api/photos');
      if (!res.ok) return;
      const data = (await res.json()) as { photos: Record<string, PhotoSlot> };
      setPhotos(data.photos || {});
    } catch {
      // ignore transient load failure
    }
  }, []);

  useEffect(() => {
    void fetchPhotos();
    const handleRefresh = () => {
      void fetchPhotos();
    };
    window.addEventListener('photos-updated', handleRefresh);
    return () => {
      window.removeEventListener('photos-updated', handleRefresh);
      ambientMusic.stop();
    };
  }, [fetchPhotos]);

  useEffect(() => {
    if (!heroFullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setHeroFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [heroFullscreen]);

  const handleUploadPhoto = async (
    slotId: string,
    file: File,
    caption?: string
  ) => {
    if (file.size > 8 * 1024 * 1024) {
      throw new Error('Please choose an image smaller than 8 MB.');
    }
    setUploadingSlot(slotId);
    try {
      const imageDataUrl = await fileToDataUrl(file);
      const response = await fetch('/api/photos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slotId, imageDataUrl, caption }),
      });
      const payload = (await response.json()) as {
        photos?: Record<string, PhotoSlot>;
        error?: string;
      };
      if (!response.ok || !payload.photos) {
        throw new Error(payload.error || 'Failed to upload photograph.');
      }
      setPhotos(payload.photos);
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleRemovePhoto = async (slotId: string) => {
    setUploadingSlot(slotId);
    try {
      const response = await fetch(`/api/photos/${encodeURIComponent(slotId)}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        const payload = (await response.json()) as {
          photos: Record<string, PhotoSlot>;
        };
        setPhotos(payload.photos);
      }
    } finally {
      setUploadingSlot(null);
    }
  };

  const toggleMusic = () => {
    const nextState = ambientMusic.toggle();
    setMusicPlaying(nextState);
  };

  const heroSlot = photos.hero || INITIAL_PHOTOS.hero;

  return (
    <div className="min-h-screen bg-[#FAFBFD] text-[#172A3A] alpana-lattice-bg">
      {/* Top Navigation Bar — 3-Zone Contract */}
      <header className="sticky top-0 z-40 border-b border-[#B89352]/20 bg-[#FAFBFD]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8 py-3.5">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-[#172A3A] whitespace-nowrap shrink-0"
          >
            Aarav&apos;s Mukhebhaat
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#415668]"
          >
            <a
              href="#details"
              className="hover:text-[#234E70] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Event Details
            </a>
            <a
              href="#tradition"
              className="hover:text-[#234E70] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Mukhebhaat
            </a>
            <a
              href="#family"
              className="hover:text-[#234E70] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Family
            </a>
            <a
              href="#venue"
              className="hover:text-[#234E70] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Venue
            </a>
            <a
              href="#gallery"
              className="hover:text-[#234E70] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Gallery
            </a>
          </nav>
        </div>
      </header>

      <main id="top">
        {/* 1. HERO SECTION */}
        <section className="relative overflow-hidden border-b border-[#B89352]/20">
          {/* Luxury generated silk & hydrangea backdrop with measured pearl readability veil */}
          <div className="absolute inset-0 pointer-events-none">
            <img
              src="/src/assets/images/hero_floral_backdrop_1796108591567.jpg"
              alt=""
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#FAFBFD]/95 via-[#FAFBFD]/88 to-[#EBF2FA]/80" />
          </div>

          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              {/* Left Column: Luxury Invitation Typography */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-7 flex flex-col justify-center"
              >
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm font-medium tracking-[0.2em] uppercase text-[#8F6F36]">
                  <span>AARAV&apos;S MUKHEBHAAT</span>
                  <span aria-hidden="true">·</span>
                  <span>THE RICE CEREMONY CELEBRATION</span>
                </div>

                <h1 className="mt-4 font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.08] tracking-tight text-[#172A3A] text-balance">
                  OUR LITTLE AARAV TURNS 6 MONTHS!
                </h1>

                <p className="mt-5 font-serif italic text-xl sm:text-2xl text-[#234E70] leading-snug max-w-2xl">
                  &ldquo;Six months of happiness, countless precious memories and a lifetime of love.&rdquo;
                </p>

                <p className="mt-4 text-base sm:text-lg text-[#415668] leading-relaxed max-w-xl">
                  With immense joy and happiness, we invite you to join us in celebrating a beautiful milestone in Aarav&apos;s life.
                </p>

                {/* Prominent Invitation Date Strip */}
                <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-[#B89352]/30 py-3.5 text-sm sm:text-base text-[#172A3A]">
                  <div className="flex items-center gap-2 font-medium">
                    <Calendar className="w-4 h-4 text-[#8F6F36] shrink-0" aria-hidden="true" />
                    <span>Sunday, 6th December 2026</span>
                  </div>
                  <span className="hidden sm:inline text-[#B89352]" aria-hidden="true">
                    ·
                  </span>
                  <div className="flex items-center gap-2 text-[#415668]">
                    <Clock className="w-4 h-4 text-[#8F6F36] shrink-0" aria-hidden="true" />
                    <span>Evening · 5:00 PM IST</span>
                  </div>
                </div>

                {/* Primary Hero Actions */}
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href="#details"
                    className="inline-flex items-center justify-center rounded-xl bg-[#234E70] px-7 py-3.5 text-sm font-medium tracking-wide text-white shadow-sm hover:bg-[#1A3B56] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234E70] transition-colors whitespace-nowrap"
                  >
                    Event Details
                  </a>
                  <a
                    href="#venue"
                    className="inline-flex items-center justify-center rounded-xl border border-[#B89352]/55 bg-white/85 px-6 py-3.5 text-sm font-medium text-[#172A3A] hover:bg-[#EBF2FA] transition-colors whitespace-nowrap"
                  >
                    View Venue &amp; Map
                  </a>
                  <button
                    type="button"
                    onClick={toggleMusic}
                    aria-pressed={musicPlaying}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#B89352]/40 bg-[#F9F6F0]/90 px-4 py-3.5 text-sm font-medium text-[#172A3A] hover:bg-[#EBF2FA] transition-colors whitespace-nowrap"
                  >
                    {musicPlaying ? (
                      <>
                        <Pause className="w-4 h-4 text-[#234E70] shrink-0" aria-hidden="true" />
                        <span>Pause Music</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 text-[#234E70] shrink-0" aria-hidden="true" />
                        <span>Play Celebration Music</span>
                      </>
                    )}
                  </button>
                </div>
              </motion.div>

              {/* Right Column: Heirloom Portrait Frame for Aarav */}
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-5 flex items-center justify-center"
              >
                <div className="relative w-full max-w-md rounded-[2rem] border border-[#B89352]/45 bg-white/90 p-4 shadow-[0_20px_50px_rgba(23,42,58,0.08)]">
                  <AlpanaCornerOrnament
                    position="top-left"
                    className="absolute top-3 left-3 z-10 w-8 h-8"
                  />
                  <AlpanaCornerOrnament
                    position="top-right"
                    className="absolute top-3 right-3 z-10 w-8 h-8"
                  />

                  <input
                    ref={heroFileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    className="sr-only"
                    aria-label="Upload Aarav's hero portrait"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (!file) return;
                      setHeroError(null);
                      void handleUploadPhoto('hero', file).catch((err) => {
                        setHeroError(
                          err instanceof Error ? err.message : 'Upload failed.'
                        );
                      });
                    }}
                  />

                  <div className="relative aspect-[3/4] w-full overflow-hidden rounded-t-[9rem] rounded-b-2xl border border-[#B89352]/35 bg-gradient-to-b from-[#EBF2FA] via-[#FAFBFD] to-[#F3EDE2]">
                    {heroSlot.imageUrl ? (
                      <img
                        src={heroSlot.imageUrl}
                        alt="Aarav's portrait for his 6-month Mukhebhaat celebration"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover cursor-pointer transition-transform duration-500 hover:scale-[1.03]"
                        onClick={() => setHeroFullscreen(true)}
                      />
                    ) : (
                      <button
                        type="button"
                        disabled={uploadingSlot === 'hero'}
                        onClick={() => heroFileInputRef.current?.click()}
                        className="flex h-full w-full flex-col items-center justify-center px-8 text-center transition-colors hover:bg-[#DCE8F5]/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234E70]"
                      >
                        <ShankhaMotif className="w-11 h-11 opacity-85" />
                        <span className="mt-4 font-serif text-2xl sm:text-3xl font-semibold text-[#172A3A]">
                          Little Aarav
                        </span>
                        <span className="mt-1.5 text-xs tracking-[0.2em] uppercase text-[#8F6F36]">
                          Six Months of Grace
                        </span>
                        <span className="mt-6 inline-flex items-center gap-2 rounded-xl border border-[#B89352]/50 bg-white px-4 py-2.5 text-xs font-medium text-[#234E70] shadow-sm">
                          <Camera className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>
                            {uploadingSlot === 'hero'
                              ? 'Uploading Portrait...'
                              : "Upload Aarav's Photograph"}
                          </span>
                        </span>
                      </button>
                    )}
                  </div>

                  {heroError && (
                    <p className="mt-2 text-center text-xs text-rose-700">{heroError}</p>
                  )}

                  <div className="mt-3.5 text-center">
                    <p className="font-serif text-lg font-semibold text-[#172A3A]">
                      Aarav Dey
                    </p>
                    <p className="text-xs tracking-[0.16em] uppercase text-[#5A6D7E]">
                      Mukhebhaat · 6th December 2026
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* 2. EVENT DETAILS & LIVE COUNTDOWN */}
        <section
          id="details"
          className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-[#FAFBFD]"
        >
          <div className="mx-auto max-w-6xl">
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#8F6F36]">
                Save The Date
              </p>
              <h2 className="mt-3 font-serif text-3xl sm:text-4xl md:text-5xl font-semibold text-[#172A3A] text-balance">
                Sunday, 6th December 2026
              </h2>
              <p className="mt-3 text-base text-[#415668]">
                An auspicious evening of blessings, tradition, and joyful togetherness.
              </p>
              <AlpanaLotusDivider className="mt-6" />
            </div>

            {/* Event Information Grid */}
            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
              <div className="rounded-2xl border border-[#B89352]/30 bg-white p-6 shadow-[0_6px_24px_rgba(23,42,58,0.03)]">
                <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#8F6F36]">
                  Event
                </p>
                <p className="mt-2.5 font-serif text-xl sm:text-2xl font-semibold text-[#172A3A]">
                  Rice Ceremony – Mukhebhaat
                </p>
              </div>

              <div className="rounded-2xl border border-[#B89352]/30 bg-white p-6 shadow-[0_6px_24px_rgba(23,42,58,0.03)]">
                <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#8F6F36]">
                  Celebration
                </p>
                <p className="mt-2.5 font-serif text-xl sm:text-2xl font-semibold text-[#172A3A]">
                  Aarav Turns 6 Months
                </p>
              </div>

              <div className="rounded-2xl border border-[#234E70]/30 bg-[#EBF2FA]/75 p-6 shadow-[0_6px_24px_rgba(23,42,58,0.04)]">
                <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#234E70]">
                  Date
                </p>
                <p className="mt-2.5 font-serif text-xl sm:text-2xl font-semibold text-[#172A3A]">
                  Sunday, 6th December 2026
                </p>
              </div>

              <div className="rounded-2xl border border-[#B89352]/30 bg-white p-6 shadow-[0_6px_24px_rgba(23,42,58,0.03)]">
                <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#8F6F36]">
                  Time
                </p>
                <p className="mt-2.5 font-serif text-xl sm:text-2xl font-semibold text-[#172A3A]">
                  Evening
                </p>
              </div>

              <div className="rounded-2xl border border-[#B89352]/30 bg-[#F9F6F0] p-6 shadow-[0_6px_24px_rgba(23,42,58,0.03)] sm:col-span-2 lg:col-span-1">
                <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#8F6F36]">
                  Countdown Target
                </p>
                <p className="mt-2.5 font-serif text-xl sm:text-2xl font-semibold text-[#172A3A]">
                  6th December 2026, 5:00 PM IST
                </p>
              </div>
            </div>

            {/* Real-Time IST Countdown Timer */}
            <div className="mt-14 sm:mt-16">
              <h3 className="mb-8 text-center font-serif text-2xl sm:text-3xl font-medium text-[#234E70]">
                Counting Every Moment Until the Celebration
              </h3>
              <CountdownTimer />
            </div>
          </div>
        </section>

        {/* 3. MUKHEBHAAT CELEBRATION SECTION */}
        <section
          id="tradition"
          className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-[#F4F7FB] to-[#F9F6F0] border-t border-[#B89352]/15"
        >
          <div className="mx-auto max-w-6xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              <div className="lg:col-span-6">
                <div className="relative overflow-hidden rounded-2xl border border-[#B89352]/35 bg-white p-3 shadow-[0_14px_40px_rgba(23,42,58,0.06)]">
                  <img
                    src="/src/assets/images/mukhebhaat_ceremonial_thala_1796108592895.jpg"
                    alt="Traditional Bengali Mukhebhaat kansa ceremonial platter with aromatic rice, payesh, tulsi leaf, and shankha conch shell"
                    referrerPolicy="no-referrer"
                    className="aspect-[4/3] w-full rounded-xl object-cover"
                  />
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="flex items-center gap-3 text-xs font-medium tracking-[0.22em] uppercase text-[#8F6F36]">
                  <ShankhaMotif className="w-7 h-7" />
                  <span>Bengali Heritage &amp; Blessing</span>
                </div>

                <h2 className="mt-4 font-serif text-3xl sm:text-4xl md:text-5xl font-semibold text-[#172A3A] text-balance">
                  A LITTLE BITE, A BIG MILESTONE
                </h2>

                <div className="mt-6 h-px w-24 bg-[#B89352]/60" />

                <p className="mt-6 text-base sm:text-lg text-[#415668] leading-[1.75]">
                  Six beautiful months have passed since Aarav brought endless happiness into our lives. Now, it&apos;s time to celebrate another precious milestone – his Rice Ceremony, traditionally known as Mukhebhaat. We would be delighted to share this special moment with our family and loved ones.
                </p>

                <div className="mt-8 grid grid-cols-2 gap-6 pt-6 border-t border-[#B89352]/25">
                  <div>
                    <p className="font-serif text-xl font-semibold text-[#172A3A]">
                      Shubho Annaprashan
                    </p>
                    <p className="mt-1 text-sm text-[#5A6D7E] leading-relaxed">
                      Aarav&apos;s first auspicious taste of sacred rice blessed by elders.
                    </p>
                  </div>
                  <div>
                    <p className="font-serif text-xl font-semibold text-[#172A3A]">
                      Aashirbad &amp; Love
                    </p>
                    <p className="mt-1 text-sm text-[#5A6D7E] leading-relaxed">
                      Warm wishes for health, wisdom, and a luminous life ahead.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. FAMILY INVITATION SECTION */}
        <section
          id="family"
          className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-[#FAFBFD] border-t border-[#B89352]/15"
        >
          <div className="mx-auto max-w-5xl">
            <div className="relative rounded-3xl border border-[#B89352]/40 bg-gradient-to-b from-white via-[#FAFBFD] to-[#F9F6F0] px-6 py-12 sm:px-12 sm:py-16 shadow-[0_18px_50px_rgba(23,42,58,0.06)]">
              <AlpanaCornerOrnament
                position="top-left"
                className="absolute top-4 left-4"
              />
              <AlpanaCornerOrnament
                position="top-right"
                className="absolute top-4 right-4"
              />
              <AlpanaCornerOrnament
                position="bottom-left"
                className="absolute bottom-4 left-4"
              />
              <AlpanaCornerOrnament
                position="bottom-right"
                className="absolute bottom-4 right-4"
              />

              <div className="mx-auto max-w-2xl text-center">
                <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#8F6F36]">
                  From Our Family Hearts
                </p>
                <h2 className="mt-3 font-serif text-3xl sm:text-4xl md:text-5xl font-semibold text-[#172A3A] text-balance">
                  WITH LOVE AND BLESSINGS
                </h2>
                <AlpanaLotusDivider className="mt-5" />

                <p className="mt-7 font-serif italic text-xl sm:text-2xl text-[#234E70] leading-relaxed">
                  &ldquo;On behalf of our family, we warmly welcome you to join us and celebrate the special occasion of our little Aarav&apos;s Rice Ceremony (Mukhebhaat).&rdquo;
                </p>

                {/* Stationery accent vignette */}
                <div className="mx-auto mt-8 max-w-md overflow-hidden rounded-2xl border border-[#B89352]/30">
                  <img
                    src="/src/assets/images/bengali_alpana_stationery_1796108592812.jpg"
                    alt="Embossed champagne gold Bengali alpana stationery with pastel blue silk ribbon"
                    referrerPolicy="no-referrer"
                    className="h-44 w-full object-cover"
                  />
                </div>

                {/* With Love From */}
                <div className="mt-10">
                  <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#8F6F36]">
                    WITH LOVE FROM
                  </p>
                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-5 text-center">
                    {[
                      {
                        name: 'Deviprasad Dey',
                        role: 'Dadu',
                        image: '/src/assets/images/family_dadu_portrait_1796140530424.jpg',
                        delay: 0,
                      },
                      {
                        name: 'Aditi Dey',
                        role: 'Dida',
                        image: '/src/assets/images/family_dida_portrait_1796140531612.jpg',
                        delay: 0.08,
                      },
                      {
                        name: 'Chun Pamei Dey',
                        role: 'Maa',
                        image: '/src/assets/images/family_maa_portrait_1796140531397.jpg',
                        delay: 0.16,
                      },
                      {
                        name: 'Akash Dey',
                        role: 'Baba',
                        image: '/src/assets/images/family_baba_portrait_1796140532194.jpg',
                        delay: 0.24,
                      },
                    ].map((member, idx) => (
                      <motion.div
                        key={member.role}
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{
                          duration: 0.55,
                          delay: member.delay,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        whileHover={{ y: -4 }}
                        className="group flex flex-col items-center rounded-2xl border border-[#B89352]/30 bg-white/90 px-6 py-6 shadow-[0_8px_24px_rgba(23,42,58,0.04)] transition-shadow duration-200 hover:shadow-[0_14px_32px_rgba(23,42,58,0.08)]"
                      >
                        <motion.div
                          animate={{ y: [0, -4, 0] }}
                          transition={{
                            duration: 4.5,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            delay: idx * 0.6,
                          }}
                          className="relative h-28 w-28 sm:h-32 sm:w-32 overflow-hidden rounded-full border-2 border-[#B89352]/55 bg-gradient-to-br from-[#EBF2FA] to-[#F3EDE2] p-1 shadow-[0_6px_18px_rgba(184,147,82,0.18)]"
                        >
                          <img
                            src={member.image}
                            alt={`${member.name} – ${member.role}`}
                            referrerPolicy="no-referrer"
                            className="h-full w-full rounded-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                          />
                        </motion.div>
                        <p className="mt-4 font-serif text-xl sm:text-2xl font-semibold text-[#172A3A]">
                          {member.name}
                        </p>
                        <p className="mt-1 text-xs font-medium tracking-[0.2em] uppercase text-[#8F6F36]">
                          {member.role}
                        </p>
                      </motion.div>
                    ))}
                  </div>
                </div>

                <p className="mt-10 text-base text-[#415668] leading-relaxed max-w-xl mx-auto">
                  Your gracious presence, love and blessings will make this beautiful occasion even more memorable for our family. We look forward to celebrating this special day with you.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. GOOGLE MAPS – EVENT LOCATION */}
        <VenueMapSection />

        {/* 6. AARAV'S PHOTO GALLERY */}
        <PhotoGallerySection photos={photos} />
      </main>

      {/* 8. FOOTER SECTION */}
      <footer className="border-t border-[#B89352]/25 bg-[#172A3A] text-[#FAFBFD] py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <ShankhaMotif className="mx-auto w-9 h-9 text-[#D7B87B]" />

          <h2 className="mt-5 font-serif text-3xl sm:text-4xl font-semibold text-white tracking-wide text-balance">
            THANK YOU FOR BEING PART OF OUR HAPPINESS
          </h2>

          <p className="mt-4 text-base text-[#DCE8F5] max-w-xl mx-auto leading-relaxed">
            Your love, presence and blessings will make Aarav&apos;s special day unforgettable.
          </p>

          <div className="mt-10 pt-8 border-t border-white/15">
            <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#D7B87B]">
              WITH LOVE
            </p>
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm text-[#EBF2FA]">
              <div>
                <span className="block text-xs text-[#9DB3C7] uppercase tracking-wider">
                  Dadu
                </span>
                <span className="mt-0.5 block font-serif text-lg">Deviprasad Dey</span>
              </div>
              <div>
                <span className="block text-xs text-[#9DB3C7] uppercase tracking-wider">
                  Dida
                </span>
                <span className="mt-0.5 block font-serif text-lg">Aditi Dey</span>
              </div>
              <div>
                <span className="block text-xs text-[#9DB3C7] uppercase tracking-wider">
                  Maa
                </span>
                <span className="mt-0.5 block font-serif text-lg">Chun Pamei Dey</span>
              </div>
              <div>
                <span className="block text-xs text-[#9DB3C7] uppercase tracking-wider">
                  Baba
                </span>
                <span className="mt-0.5 block font-serif text-lg">Akash Dey</span>
              </div>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 text-xs sm:text-sm text-[#C6D6E6]">
            <span className="font-medium text-white">
              Celebrating Aarav&apos;s 6 Months – Mukhebhaat
            </span>
            <span className="hidden sm:inline text-[#D7B87B]" aria-hidden="true">
              ·
            </span>
            <a
              href="tel:+917980529310"
              className="inline-flex items-center gap-1.5 hover:text-white underline underline-offset-4 transition-colors tabular-nums"
            >
              <Phone className="w-3.5 h-3.5 text-[#D7B87B]" aria-hidden="true" />
              <span>Location assistance: +91 79805 29310</span>
            </a>
          </div>
        </div>
      </footer>

      {/* Floating Ambient Music Control (Disabled by Default, Clearly Visible) */}
      <div className="fixed bottom-4 right-4 z-40">
        <button
          type="button"
          onClick={toggleMusic}
          aria-pressed={musicPlaying}
          aria-label={
            musicPlaying
              ? 'Pause instrumental celebration music'
              : 'Play soft instrumental celebration music'
          }
          className="inline-flex items-center gap-2 rounded-full border border-[#B89352]/50 bg-white/95 px-4 py-2.5 text-xs font-medium text-[#172A3A] shadow-[0_8px_24px_rgba(23,42,58,0.14)] backdrop-blur-md hover:bg-[#EBF2FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234E70] transition-colors whitespace-nowrap"
        >
          <Volume2
            className={`w-4 h-4 shrink-0 ${
              musicPlaying ? 'text-[#234E70]' : 'text-[#8F6F36]'
            }`}
            aria-hidden="true"
          />
          <span>{musicPlaying ? 'Pause Music' : 'Play Music'}</span>
        </button>
      </div>

      {/* Hero Portrait Fullscreen Modal */}
      {heroFullscreen && heroSlot.imageUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Aarav's portrait full-screen view"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1E2B]/90 backdrop-blur-sm p-4 sm:p-8"
          onClick={() => setHeroFullscreen(false)}
        >
          <div
            className="relative max-w-3xl w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setHeroFullscreen(false)}
              aria-label="Close full-screen portrait"
              className="absolute -top-12 right-0 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
            <div className="overflow-hidden rounded-2xl border border-[#B89352]/40 bg-[#172A3A] shadow-2xl">
              <img
                src={heroSlot.imageUrl}
                alt="Aarav's portrait"
                referrerPolicy="no-referrer"
                className="max-h-[80vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
