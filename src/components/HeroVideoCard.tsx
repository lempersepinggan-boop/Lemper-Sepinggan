import { useEffect, useRef, useState } from 'react';
import { Maximize2, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';

interface HeroVideoCardProps {
  videoSrc?: string;
  posterSrc?: string;
}

export function HeroVideoCard({
  videoSrc = '/media/hero-lemper.mp4',
  posterSrc = '/media/hero-lemper-poster.jpg',
}: HeroVideoCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inlineVideoRef = useRef<HTMLVideoElement>(null);
  const modalVideoRef = useRef<HTMLVideoElement>(null);

  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Defer video network request until after initial paint so LCP & page open stay instant
  useEffect(() => {
    let cancelled = false;
    const activate = () => {
      if (!cancelled) setShouldLoadVideo(true);
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(activate, { timeout: 600 });
      return () => {
        cancelled = true;
        win.cancelIdleCallback?.(id);
      };
    }

    const timer = window.setTimeout(activate, 350);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  // Pause inline video automatically when scrolled out of viewport to save CPU & battery
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Sync inline playback state with visibility & modal state
  useEffect(() => {
    const video = inlineVideoRef.current;
    if (!video || !shouldLoadVideo) return;

    if (isModalOpen || !isInView || !isPlaying) {
      video.pause();
    } else {
      video.muted = isMuted;
      const playPromise = video.play();
      if (playPromise) {
        playPromise.catch(() => {
          // Fallback to muted autoplay if browser restricts unmuted playback
          if (!video.muted) {
            video.muted = true;
            setIsMuted(true);
            video.play().catch(() => {});
          }
        });
      }
    }
  }, [shouldLoadVideo, isInView, isPlaying, isMuted, isModalOpen]);

  // Close fullscreen modal on Escape
  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen]);

  // Sync modal playback when opened
  useEffect(() => {
    const modalVideo = modalVideoRef.current;
    if (!isModalOpen || !modalVideo) return;

    if (inlineVideoRef.current) {
      modalVideo.currentTime = inlineVideoRef.current.currentTime;
    }
    modalVideo.muted = isMuted;
    modalVideo.volume = 0.85;
    modalVideo.play().catch(() => {
      modalVideo.muted = true;
      setIsMuted(true);
      modalVideo.play().catch(() => {});
    });
  }, [isModalOpen, isMuted]);

  const handleTogglePlay = () => {
    const video = inlineVideoRef.current;
    if (!shouldLoadVideo) setShouldLoadVideo(true);
    if (!video) return;

    if (video.paused) {
      setIsPlaying(true);
      video.play().catch(() => {});
    } else {
      setIsPlaying(false);
      video.pause();
    }
  };

  const handleToggleSound = () => {
    if (!shouldLoadVideo) setShouldLoadVideo(true);
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);

    const activeVideo = isModalOpen ? modalVideoRef.current : inlineVideoRef.current;
    if (activeVideo) {
      activeVideo.muted = nextMuted;
      activeVideo.volume = 0.85;
      if (!nextMuted && activeVideo.paused) {
        setIsPlaying(true);
        activeVideo.play().catch(() => {});
      }
    }
  };

  const handleOpenModal = () => {
    if (!shouldLoadVideo) setShouldLoadVideo(true);
    setIsModalOpen(true);
  };

  return (
    <>
      <div
        ref={containerRef}
        className="mt-6 rounded-2xl border border-[#E4E4DD] bg-white p-3.5 sm:p-4 shadow-[0_1px_2px_rgba(26,28,25,0.04)] max-w-xl"
      >
        <div className="flex items-stretch gap-3.5 sm:gap-4">
          {/* Compact 9:16 Portrait Video Frame */}
          <div
            role="button"
            tabIndex={0}
            onClick={handleOpenModal}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleOpenModal();
              }
            }}
            aria-label="Putar video Lemper Sepinggan dalam layar penuh"
            className="group relative w-[96px] sm:w-[112px] shrink-0 aspect-[9/16] rounded-xl overflow-hidden bg-[#241A12] border border-[#E4E4DD] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
          >
            <video
              ref={inlineVideoRef}
              src={shouldLoadVideo ? videoSrc : undefined}
              poster={posterSrc}
              muted={isMuted}
              loop
              playsInline
              preload="metadata"
              className="w-full h-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-70 group-hover:opacity-90 transition-opacity" />
            <div className="pointer-events-none absolute bottom-2 right-2 w-7 h-7 rounded-lg bg-black/60 text-white flex items-center justify-center backdrop-blur-[2px]">
              <Maximize2 className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Editorial Copy & Lightweight Controls */}
          <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
            <div>
              <p className="text-[11px] font-semibold tracking-wide uppercase text-[#1B4332]">
                Video Dapur · Lemper Bakar Hangat
              </p>
              <h2 className="mt-1 font-display text-lg sm:text-[19px] font-semibold text-[#1A1C19] leading-snug">
                Aroma Daun Pisang, Baru Diangkat dari Panggangan
              </h2>
              <p className="mt-1.5 text-xs sm:text-[13px] text-[#575B53] leading-relaxed line-clamp-3">
                Ketan pulen dan isian ayam suwir berbumbu rempah, dibakar perlahan hingga harum dan
                nikmat disantap selagi hangat.
              </p>
            </div>

            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleSound}
                aria-pressed={!isMuted}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  isMuted
                    ? 'bg-[#1B4332] hover:bg-[#143326] text-white'
                    : 'bg-[#E9F2EC] hover:bg-[#DCEBDD] text-[#1B4332] border border-[#C6DFCF]'
                }`}
              >
                {isMuted ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5 shrink-0" />
                    <span>Putar Musik</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Musik Aktif</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label={isPlaying ? 'Jeda video' : 'Putar video'}
                className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-[#D4D6CC] bg-[#FAFAF8] hover:bg-[#F0F0EB] text-[#1A1C19] text-xs font-medium transition-colors cursor-pointer"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5 shrink-0" />
                    <span>Jeda</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 shrink-0" />
                    <span>Putar</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleOpenModal}
                aria-label="Perbesar video"
                className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-[#D4D6CC] bg-white hover:bg-[#F3F3EF] text-[#4A4E47] text-xs font-medium transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Perbesar</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Vertical 9:16 Video Lightbox */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Video Lemper Bakar Sepinggan"
          onClick={() => setIsModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[380px] aspect-[9/16] max-h-[88vh] rounded-2xl overflow-hidden bg-[#18120D] border border-white/15 shadow-2xl"
          >
            <video
              ref={modalVideoRef}
              src={videoSrc}
              poster={posterSrc}
              muted={isMuted}
              loop
              playsInline
              controls
              className="w-full h-full object-cover"
            />
            <div className="absolute top-3 right-3 flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleSound}
                aria-label={isMuted ? 'Aktifkan suara' : 'Bisukan suara'}
                className="w-9 h-9 rounded-lg bg-black/65 hover:bg-black/85 text-white flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Tutup video"
                className="w-9 h-9 rounded-lg bg-black/65 hover:bg-black/85 text-white flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
