import { useEffect, useRef, useState } from "react";
import { hydrateMediaItem } from "../utils/photoStorage";

/**
 * Clean white-theme gallery lightbox supporting both photos and videos,
 * with 2-second slideshow, fullscreen mode, and right-side thumbnail sidebar.
 */
export default function PhotoLightbox({
  photos,
  initialIndex,
  title,
  onClose,
}) {
  const containerRef = useRef(null);
  const mediaItems = (photos || []).map(hydrateMediaItem).filter(Boolean);

  const [index, setIndex] = useState(initialIndex || 0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showThumbnails, setShowThumbnails] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    setIndex(initialIndex || 0);
  }, [initialIndex]);

  const safeIndex = index < mediaItems.length ? index : 0;
  const activeMedia = mediaItems[safeIndex] || null;

  useEffect(() => {
    if (!isPlaying || mediaItems.length <= 1 || !activeMedia || activeMedia.isVideo) {
      return undefined;
    }
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % mediaItems.length);
    }, 2000);
    return () => clearInterval(timer);
  }, [isPlaying, mediaItems.length, activeMedia]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !document.fullscreenElement) {
        onClose();
      } else if (e.key === "ArrowRight" && mediaItems.length > 1) {
        setIsPlaying(false);
        setIndex((i) => (i + 1) % mediaItems.length);
      } else if (e.key === "ArrowLeft" && mediaItems.length > 1) {
        setIsPlaying(false);
        setIndex((i) => (i - 1 + mediaItems.length) % mediaItems.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose, mediaItems.length]);

  if (mediaItems.length === 0 || !activeMedia) return null;

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen errors if blocked by browser policy
    }
  };

  const handleClose = async () => {
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        // Ignore
      }
    }
    onClose();
  };

  const goTo = (nextIdx) => {
    setIsPlaying(false);
    setIndex(nextIdx);
  };

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[1060] flex flex-col bg-white/95 backdrop-blur-md text-slate-900 select-none"
      role="dialog"
      aria-modal="true"
      aria-label={`${title} media viewer`}
    >
      {/* Sharp White Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 md:px-6 py-3 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-800">
            {safeIndex + 1} / {mediaItems.length}
          </span>
          <span className="text-sm font-bold text-slate-900 truncate max-w-[180px] sm:max-w-md">
            {title}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            disabled={mediaItems.length <= 1}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              isPlaying
                ? "bg-slate-900 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-950 disabled:opacity-40"
            }`}
          >
            {isPlaying ? (
              <>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="6" y="4" width="4" height="16" />
                  <rect x="14" y="4" width="4" height="16" />
                </svg>
                Pause
              </>
            ) : (
              <>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
                Start Slideshow
              </>
            )}
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-950 transition"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {isFullscreen ? (
                <>
                  <path d="M8 3v3a2 2 0 0 1-2 2H3" />
                  <path d="M21 8h-3a2 2 0 0 1-2-2V3" />
                  <path d="M3 16h3a2 2 0 0 1 2 2v3" />
                  <path d="M16 21v-3a2 2 0 0 1 2-2h3" />
                </>
              ) : (
                <>
                  <path d="M15 3h6v6" />
                  <path d="M9 21H3v-6" />
                  <path d="m21 3-7 7" />
                  <path d="m3 21 7-7" />
                </>
              )}
            </svg>
            {isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
          </button>

          <button
            type="button"
            onClick={() => setShowThumbnails((s) => !s)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              showThumbnails
                ? "bg-slate-900 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-950"
            }`}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
            </svg>
            Thumbnails
          </button>

          <button
            type="button"
            onClick={handleClose}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
            Close
          </button>
        </div>
      </div>

      {/* Main Stage + Collapsible Right-Side Thumbnails */}
      <div className="flex flex-1 overflow-hidden">
        <div className="relative flex-1 flex items-center justify-center overflow-hidden bg-slate-50/70 p-4 sm:p-8">
          {mediaItems.length > 1 && (
            <button
              type="button"
              onClick={() => goTo((safeIndex - 1 + mediaItems.length) % mediaItems.length)}
              aria-label="Previous item"
              className="absolute left-3 sm:left-6 z-10 rounded-full border border-slate-200 bg-white p-2.5 text-slate-800 shadow-sm hover:bg-slate-100 transition"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
          )}

          {activeMedia.isVideo ? (
            <video
              key={activeMedia.url}
              src={activeMedia.url}
              controls
              autoPlay
              playsInline
              onEnded={() => {
                if (isPlaying && mediaItems.length > 1) {
                  setIndex((prev) => (prev + 1) % mediaItems.length);
                }
              }}
              className={`max-h-[76vh] rounded-xl border border-slate-200 bg-black object-contain shadow-lg ${
                showThumbnails ? "max-w-[calc(100vw-11rem)] sm:max-w-[calc(100vw-13rem)]" : "max-w-[88vw]"
              }`}
            />
          ) : (
            <img
              src={activeMedia.url}
              alt={`${title} photo ${safeIndex + 1}`}
              draggable={false}
              className={`max-h-[76vh] rounded-xl border border-slate-200 bg-white object-contain shadow-lg ${
                showThumbnails ? "max-w-[calc(100vw-11rem)] sm:max-w-[calc(100vw-13rem)]" : "max-w-[88vw]"
              }`}
            />
          )}

          {mediaItems.length > 1 && (
            <button
              type="button"
              onClick={() => goTo((safeIndex + 1) % mediaItems.length)}
              aria-label="Next item"
              className="absolute right-3 sm:right-6 z-10 rounded-full border border-slate-200 bg-white p-2.5 text-slate-800 shadow-sm hover:bg-slate-100 transition"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          )}
        </div>

        {/* Right-Side Thumbnail Sidebar */}
        {showThumbnails && (
          <aside className="w-28 sm:w-36 shrink-0 border-l border-slate-200 bg-white p-2.5 sm:p-3 flex flex-col gap-2.5 overflow-y-auto no-scrollbar">
            {mediaItems.map((item, idx) => (
              <button
                key={`${idx}-${item.url.slice(0, 20)}`}
                type="button"
                onClick={() => goTo(idx)}
                className={`relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-lg border-2 transition ${
                  idx === safeIndex
                    ? "border-slate-900 shadow-sm"
                    : "border-slate-200 opacity-65 hover:opacity-100"
                }`}
              >
                {item.isVideo ? (
                  <>
                    <video
                      src={item.url}
                      muted
                      playsInline
                      preload="metadata"
                      className="h-full w-full bg-black object-cover"
                    />
                    <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25 text-white">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <polygon points="6 4 20 12 6 20 6 4" />
                      </svg>
                    </span>
                  </>
                ) : (
                  <img
                    src={item.url}
                    alt={`Thumbnail ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                )}
              </button>
            ))}
          </aside>
        )}
      </div>
    </div>
  );
}
