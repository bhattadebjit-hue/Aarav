import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { AlpanaCornerOrnament, AlpanaLotusDivider } from './AlpanaOrnaments';

export interface PhotoSlot {
  slotId: string;
  label: string;
  caption: string;
  imageUrl: string | null;
  updatedAt: string | null;
}

interface PhotoGallerySectionProps {
  photos: Record<string, PhotoSlot>;
}

const GALLERY_SLOT_IDS = [
  'gallery_1',
  'gallery_2',
  'gallery_3',
  'gallery_4',
  'gallery_5',
  'gallery_6',
];

const SLIDESHOW_INTERVAL_MS = 3800;

export function PhotoGallerySection({ photos }: PhotoGallerySectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const uploadedPhotos = GALLERY_SLOT_IDS.map((id) => photos[id]).filter(
    (slot): slot is PhotoSlot => Boolean(slot && slot.imageUrl)
  );

  const safeIndex =
    uploadedPhotos.length > 0 ? activeIndex % uploadedPhotos.length : 0;
  const currentPhoto = uploadedPhotos[safeIndex] || null;

  // Automatic slideshow timer
  useEffect(() => {
    if (isHovered || lightboxOpen || uploadedPhotos.length <= 1) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % uploadedPhotos.length);
    }, SLIDESHOW_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isHovered, lightboxOpen, uploadedPhotos.length]);

  // Keyboard navigation in fullscreen lightbox
  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
      } else if (e.key === 'ArrowRight' && uploadedPhotos.length > 1) {
        setActiveIndex((prev) => (prev + 1) % uploadedPhotos.length);
      } else if (e.key === 'ArrowLeft' && uploadedPhotos.length > 1) {
        setActiveIndex(
          (prev) => (prev - 1 + uploadedPhotos.length) % uploadedPhotos.length
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxOpen, uploadedPhotos.length]);

  const goToPrev = () => {
    if (uploadedPhotos.length <= 1) return;
    setActiveIndex(
      (prev) => (prev - 1 + uploadedPhotos.length) % uploadedPhotos.length
    );
  };

  const goToNext = () => {
    if (uploadedPhotos.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % uploadedPhotos.length);
  };

  return (
    <section
      id="gallery"
      className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-[#F4F7FB] to-[#FAFBFD] border-t border-[#B89352]/15"
    >
      <div className="mx-auto max-w-5xl">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#8F6F36]">
            Precious Milestones
          </p>
          <h2 className="mt-3 font-serif text-3xl sm:text-4xl md:text-5xl font-semibold text-[#172A3A] text-balance">
            OUR LITTLE WORLD – AARAV
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#415668] leading-relaxed">
            Enjoy a curated slideshow of Aarav&apos;s treasured moments. Click any photograph to view it in full screen.
          </p>
          <AlpanaLotusDivider className="mt-6" />
        </div>

        {currentPhoto && currentPhoto.imageUrl && (
          <div
            className="mt-12 mx-auto max-w-3xl"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            {/* Main Luxury Framed Slideshow Stage */}
            <div className="relative rounded-3xl border border-[#B89352]/40 bg-white p-3 sm:p-5 shadow-[0_18px_50px_rgba(23,42,58,0.07)]">
              <AlpanaCornerOrnament
                position="top-left"
                className="absolute top-2.5 left-2.5 z-10 w-8 h-8"
              />
              <AlpanaCornerOrnament
                position="top-right"
                className="absolute top-2.5 right-2.5 z-10 w-8 h-8"
              />
              <AlpanaCornerOrnament
                position="bottom-left"
                className="absolute bottom-2.5 left-2.5 z-10 w-8 h-8"
              />
              <AlpanaCornerOrnament
                position="bottom-right"
                className="absolute bottom-2.5 right-2.5 z-10 w-8 h-8"
              />

              <div className="relative h-[380px] sm:h-[480px] md:h-[540px] w-full overflow-hidden rounded-2xl bg-gradient-to-b from-[#FAFBFD] via-[#F4F7FB] to-[#F3EDE2]">
                <AnimatePresence mode="wait">
                  <motion.button
                    key={currentPhoto.slotId}
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    aria-label={`View photograph ${safeIndex + 1} of ${uploadedPhotos.length} in full screen`}
                    initial={{ opacity: 0, scale: 1.02 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                    className="flex h-full w-full items-center justify-center p-2 sm:p-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234E70]"
                  >
                    <img
                      src={currentPhoto.imageUrl}
                      alt={currentPhoto.caption || currentPhoto.label}
                      referrerPolicy="no-referrer"
                      className="max-h-full max-w-full rounded-xl object-contain shadow-[0_10px_30px_rgba(23,42,58,0.1)]"
                    />
                  </motion.button>
                </AnimatePresence>

                {/* Prev / Next Controls */}
                {uploadedPhotos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={goToPrev}
                      aria-label="Previous photograph"
                      className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#B89352]/40 bg-white/90 text-[#172A3A] shadow-sm backdrop-blur-sm hover:bg-white transition-colors"
                    >
                      <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={goToNext}
                      aria-label="Next photograph"
                      className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#B89352]/40 bg-white/90 text-[#172A3A] shadow-sm backdrop-blur-sm hover:bg-white transition-colors"
                    >
                      <ChevronRight className="w-5 h-5" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>

              {/* Thumbnail Strip */}
              {uploadedPhotos.length > 1 && (
                <div className="mt-4 flex items-center justify-center gap-2.5 overflow-x-auto px-2 py-1">
                  {uploadedPhotos.map((slot, idx) => {
                    const isActive = idx === safeIndex;
                    return (
                      <button
                        key={slot.slotId}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        aria-label={`Show photograph ${idx + 1}`}
                        aria-current={isActive ? 'true' : undefined}
                        className={`relative h-14 w-14 sm:h-16 sm:w-16 shrink-0 overflow-hidden rounded-xl border-2 transition-all duration-200 ${
                          isActive
                            ? 'border-[#234E70] scale-105 shadow-sm'
                            : 'border-[#B89352]/25 opacity-65 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={slot.imageUrl!}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {lightboxOpen && currentPhoto && currentPhoto.imageUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={currentPhoto.caption || currentPhoto.label}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1E2B]/90 backdrop-blur-sm p-4 sm:p-8"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-w-5xl w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close full-screen view"
              className="absolute -top-12 right-0 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="relative w-full overflow-hidden rounded-2xl border border-[#B89352]/40 bg-[#172A3A] shadow-2xl">
              <img
                src={currentPhoto.imageUrl}
                alt={currentPhoto.caption || currentPhoto.label}
                referrerPolicy="no-referrer"
                className="max-h-[80vh] w-full object-contain mx-auto"
              />
            </div>

            {uploadedPhotos.length > 1 && (
              <div className="mt-4 flex items-center justify-center gap-3 text-white">
                <button
                  type="button"
                  onClick={goToPrev}
                  aria-label="Previous photograph"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 hover:bg-white/20 transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                </button>
                <span className="text-xs tracking-[0.18em] text-[#D7B87B] tabular-nums">
                  {safeIndex + 1} / {uploadedPhotos.length}
                </span>
                <button
                  type="button"
                  onClick={goToNext}
                  aria-label="Next photograph"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 hover:bg-white/20 transition-colors"
                >
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
