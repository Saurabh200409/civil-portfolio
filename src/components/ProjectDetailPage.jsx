import { useEffect, useRef, useState } from "react";
import { Container, Row, Col } from "react-bootstrap";
import PhotoLightbox from "./PhotoLightbox";
import { hydrateMediaItem } from "../utils/photoStorage";

function FrontPhotoViewer({ media, title, onClose }) {
  const viewerRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !document.fullscreenElement) {
        onClose();
      }
    };
    document.addEventListener("fullscreenchange", onFsChange);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("fullscreenchange", onFsChange);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  if (!media) return null;

  const zoomIn = (e) => {
    e.stopPropagation();
    setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))));
  };

  const zoomOut = (e) => {
    e.stopPropagation();
    setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))));
  };

  const resetZoom = (e) => {
    e.stopPropagation();
    setZoom(1);
  };

  const toggleFullscreen = async (e) => {
    e.stopPropagation();
    try {
      if (!document.fullscreenElement && viewerRef.current) {
        await viewerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen errors if blocked by browser policy
    }
  };

  const handleClose = async (e) => {
    e.stopPropagation();
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        // Ignore
      }
    }
    onClose();
  };

  return (
    <div
      ref={viewerRef}
      onClick={handleClose}
      className="fixed inset-0 z-[1060] flex flex-col bg-white/95 backdrop-blur-md p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`${title} photo view`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-3.5">
        <span className="text-sm font-bold tracking-tight text-slate-900 truncate">{title}</span>

        <div
          onClick={(e) => e.stopPropagation()}
          className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/95 p-1.5 shadow-md backdrop-blur-md"
        >
          <button
            type="button"
            onClick={zoomOut}
            disabled={zoom <= 0.5}
            title="Zoom Out"
            aria-label="Zoom out"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-700 hover:bg-slate-900 hover:text-white active:scale-95 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-700 transition-all duration-150"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M5 12h14" />
            </svg>
          </button>

          <button
            type="button"
            onClick={resetZoom}
            title="Reset zoom to 100%"
            className="h-8 rounded-full px-2.5 text-xs font-bold tabular-nums text-slate-800 hover:bg-slate-100 transition-colors"
          >
            {Math.round(zoom * 100)}%
          </button>

          <button
            type="button"
            onClick={zoomIn}
            disabled={zoom >= 3}
            title="Zoom In"
            aria-label="Zoom in"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-700 hover:bg-slate-900 hover:text-white active:scale-95 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-700 transition-all duration-150"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M12 5v14" />
              <path d="M5 12h14" />
            </svg>
          </button>

          <span className="mx-0.5 h-5 w-px bg-slate-200" aria-hidden="true" />

          <button
            type="button"
            onClick={toggleFullscreen}
            className="inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 active:scale-95 transition-all duration-150"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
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
            {isFullscreen ? "Exit Full Screen" : "Full Screen"}
          </button>

          <button
            type="button"
            onClick={handleClose}
            className="inline-flex h-8 items-center gap-1.5 rounded-full bg-slate-950 px-4 text-xs font-semibold text-white shadow-sm hover:bg-slate-800 active:scale-95 transition-all duration-150"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
            Close
          </button>
        </div>
      </div>

      <div
        className={`flex-1 flex items-center justify-center pt-3 ${
          zoom > 1 ? "overflow-auto no-scrollbar" : "overflow-hidden"
        }`}
      >
        {media.isVideo ? (
          <video
            src={media.url}
            controls
            autoPlay
            playsInline
            onClick={(e) => e.stopPropagation()}
            className="max-h-[80vh] max-w-[92vw] rounded-xl border border-slate-200 bg-black shadow-lg"
          />
        ) : (
          <img
            src={media.url}
            alt={title}
            onClick={(e) => e.stopPropagation()}
            style={{ transform: `scale(${zoom})` }}
            className="max-h-[80vh] max-w-[92vw] origin-center rounded-xl border border-slate-200 bg-white object-contain shadow-lg transition-transform duration-200 ease-out"
          />
        )}
      </div>
    </div>
  );
}

/**
 * Project detail page showing the front cover photo (View -> Full Screen + Close),
 * key metrics, overview, and interactive gallery with 360° & slideshow viewer.
 */
export default function ProjectDetailPage({
  project,
  coverMedia,
  photos,
  onBack,
  onAddPhotos,
}) {
  const [showFrontFull, setShowFrontFull] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  if (!project) return null;

  const mediaItems = (photos || []).map(hydrateMediaItem).filter(Boolean);
  const frontMedia =
    hydrateMediaItem(coverMedia) ||
    mediaItems.find((m) => !m.isVideo) ||
    mediaItems[0] ||
    null;

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    onAddPhotos(project.id, files);
    e.target.value = "";
  };

  return (
    <main className="bg-slate-50/40 py-6 md:py-8 min-h-[calc(100vh-130px)]">
      <Container fluid className="px-3 sm:px-6 lg:px-10">
          {/* Compact Top Bar */}
          <div className="mb-4 flex items-center">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 hover:text-slate-950 transition"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="m12 19-7-7 7-7" />
                <path d="M19 12H5" />
              </svg>
              Back to Projects
            </button>
          </div>

          {/* Main Project Summary Card */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 md:p-6 shadow-sm">
            <div className="mb-4">
              <h1 className="text-2xl md:text-3xl font-extrabold uppercase tracking-wide text-slate-950 m-0">
                {project.title}
              </h1>
              <p className="mt-1 text-xs font-medium text-slate-500 m-0">
                {project.location} · {project.year}
              </p>
            </div>

            <Row className="g-4 align-items-start">
              {/* Left: Full uncropped Front Media with View button -> Full Screen & Close */}
              <Col md={6}>
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                  {frontMedia ? (
                    <div
                      onClick={() => setShowFrontFull(true)}
                      className="group relative block w-full overflow-hidden cursor-pointer"
                    >
                      {frontMedia.isVideo ? (
                        <video
                          src={frontMedia.url}
                          controls
                          playsInline
                          onClick={(e) => e.stopPropagation()}
                          className="block w-full h-auto max-h-[540px] bg-black object-contain"
                        />
                      ) : (
                        <img
                          src={frontMedia.url}
                          alt={project.title}
                          className="block w-full h-auto max-h-[540px] object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowFrontFull(true);
                        }}
                        className="absolute bottom-3.5 right-3.5 z-10 inline-flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-md px-4 py-2 text-xs font-bold text-slate-900 shadow-lg border border-slate-200/80 hover:bg-slate-950 hover:text-white hover:border-slate-950 active:scale-95 transition-all duration-200"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                        View
                      </button>
                    </div>
                  ) : (
                    <label className="flex h-[320px] sm:h-[360px] w-full cursor-pointer flex-col items-center justify-center p-5 text-center bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:16px_16px] hover:bg-slate-100/70 transition">
                      <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-full bg-white border border-slate-200 text-slate-500 shadow-sm">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                          <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                          <circle cx="9" cy="9" r="2" />
                          <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                        </svg>
                      </div>
                      <span className="text-xs font-semibold text-slate-800">
                        Upload Project Photos &amp; Videos
                      </span>
                      <span className="mt-1 text-[11px] text-slate-500 max-w-[230px]">
                        Click here to add photos or walkthrough videos
                      </span>
                      <input
                        type="file"
                        accept="image/*,video/*"
                        multiple
                        className="hidden"
                        onChange={handleFileChange}
                      />
                    </label>
                  )}
                </div>
              </Col>

              {/* Right: Details + Overview */}
              <Col md={6} className="flex flex-col gap-3.5">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    ["Location", project.location],
                    ["Year", project.year],
                    ["Plot Area", project.plotArea],
                    ["Built-up Area", project.builtArea],
                    ["Type", project.category],
                  ].map(([label, value], i) => (
                    <div
                      key={label}
                      className={`rounded-xl border border-slate-200/70 bg-slate-50/80 px-4 py-3.5 ${
                        i === 4 ? "col-span-2" : ""
                      }`}
                    >
                      {i !== 4 && (
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          {label}
                        </div>
                      )}
                      <div className={`${i === 4 ? "" : "mt-1 "}text-base sm:text-lg font-bold text-slate-900`}>
                        {value}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-slate-200/70 bg-slate-50/60 p-4 sm:p-5">
                  <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Project Overview
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed m-0">
                    {project.description}
                  </p>
                </div>
              </Col>
            </Row>
          </div>

          {/* Individual Separate Gallery Photos & Videos */}
          <section className="mt-8">
            <div className="flex justify-end mb-4">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-all">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M12 5v14" />
                  <path d="M5 12h14" />
                </svg>
                Add Photos / Videos
                <input
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  className="hidden"
                  onChange={handleFileChange}
                />
              </label>
            </div>

            {mediaItems.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                {mediaItems.map((item, idx) => (
                  <button
                    key={`${idx}-${item.url.slice(0, 24)}`}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className="group relative aspect-[5/4] w-full overflow-hidden rounded-xl border border-slate-200/80 bg-slate-100 p-0 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer"
                  >
                    {item.isVideo ? (
                      <>
                        <video
                          src={item.url}
                          muted
                          playsInline
                          preload="metadata"
                          className="absolute inset-0 block h-full w-full bg-black object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                        <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-slate-950 shadow-lg transition-transform duration-300 group-hover:scale-110">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                              <polygon points="6 4 20 12 6 20 6 4" />
                            </svg>
                          </span>
                        </span>
                        <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-black/75 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                          Video
                        </span>
                      </>
                    ) : (
                      <img
                        src={item.url}
                        alt={`${project.title} photo ${idx + 1}`}
                        className="absolute inset-0 block h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    )}
                    <div className="pointer-events-none absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/15" />
                  </button>
                ))}
              </div>
            )}
          </section>
      </Container>

      {showFrontFull && (
        <FrontPhotoViewer
          media={frontMedia}
          title={project.title}
          onClose={() => setShowFrontFull(false)}
        />
      )}

      {lightboxIndex !== null && (
        <PhotoLightbox
          photos={mediaItems}
          initialIndex={lightboxIndex}
          title={project.title}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </main>
  );
}
