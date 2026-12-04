import { useEffect, useState } from "react";
import { Modal, Row, Col } from "react-bootstrap";

/**
 * Interactive project folder modal showing all project photos,
 * an inline photo uploader, and full engineering specifications.
 */
export default function ProjectModal({
  project,
  photos,
  onClose,
  onAddPhotos,
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [project?.id]);

  if (!project) return null;

  const safeIndex = activeIndex < photos.length ? activeIndex : 0;
  const activePhoto = photos[safeIndex] || "";

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    onAddPhotos(project.id, files, () => {
      setActiveIndex(photos.length);
    });
    e.target.value = "";
  };

  const prevPhoto = () => {
    setActiveIndex((i) => (i - 1 + photos.length) % photos.length);
  };

  const nextPhoto = () => {
    setActiveIndex((i) => (i + 1) % photos.length);
  };

  return (
    <Modal show={!!project} onHide={onClose} centered size="lg">
      <Modal.Header closeButton className="border-slate-200 bg-white px-4 py-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
              {project.category}
            </span>
            <span className="text-xs font-medium text-slate-500">
              {project.status} · {project.year}
            </span>
          </div>
          <Modal.Title className="text-xl font-bold text-slate-900">
            {project.title}
          </Modal.Title>
        </div>
      </Modal.Header>

      <Modal.Body className="bg-white p-4">
        {/* Main Photo Viewer */}
        <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          {activePhoto ? (
            <img
              src={activePhoto}
              alt={`${project.title} view ${safeIndex + 1}`}
              className="h-72 md:h-96 w-full object-cover"
            />
          ) : (
            <div className="flex h-72 md:h-80 w-full flex-col items-center justify-center p-6 text-center bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:18px_18px]">
              <div className="rounded-full bg-white p-3 shadow-sm border border-slate-200 mb-3 text-slate-500">
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                  <circle cx="9" cy="9" r="2" />
                  <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                </svg>
              </div>
              <p className="text-sm font-semibold text-slate-800 mb-1">
                No photos added to this project folder yet
              </p>
              <p className="text-xs text-slate-500 max-w-sm mb-3">
                Click &ldquo;Add Photos&rdquo; below to preview site images immediately, or add image paths in projects.js.
              </p>
            </div>
          )}

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={prevPhoto}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-slate-800 shadow hover:bg-white transition"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>
              <button
                type="button"
                onClick={nextPhoto}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-slate-800 shadow hover:bg-white transition"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </>
          )}
        </div>

        {/* Gallery Strip + Add Photos Control */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {photos.map((src, idx) => (
              <button
                key={`${idx}-${src.slice(0, 24)}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`h-14 w-20 overflow-hidden rounded-lg border-2 transition ${
                  idx === safeIndex
                    ? "border-slate-900 shadow-sm"
                    : "border-slate-200 opacity-75 hover:opacity-100"
                }`}
              >
                <img
                  src={src}
                  alt={`${project.title} thumbnail ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}

            <label className="inline-flex h-14 cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3.5 text-xs font-semibold text-slate-700 hover:border-slate-500 hover:bg-slate-100 transition">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 5v14" />
                <path d="M5 12h14" />
              </svg>
              Add Photos
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleFileChange}
              />
            </label>
          </div>

          <span className="text-xs font-medium text-slate-500">
            {photos.length} {photos.length === 1 ? "photo" : "photos"} in folder
          </span>
        </div>

        {/* Description & Highlights */}
        <div className="mt-5 border-t border-slate-100 pt-4">
          <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Project Overview
          </h4>
          <p className="text-slate-700 leading-relaxed mb-4">
            {project.description}
          </p>

          {project.highlights && project.highlights.length > 0 && (
            <div className="mb-4">
              <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Key Specifications
              </h5>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 list-none p-0 m-0">
                {project.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700 border border-slate-100"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-900 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Row className="g-2 pt-2">
            {[
              ["Location", project.location],
              ["Year", project.year],
              ["Client", project.client],
              ["Area / Scale", project.area],
              ["Category", project.category],
              ["Status", project.status],
            ].map(([label, value]) => (
              <Col xs={6} sm={4} key={label}>
                <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-2.5">
                  <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    {label}
                  </div>
                  <div className="text-sm font-semibold text-slate-800 mt-0.5">
                    {value}
                  </div>
                </div>
              </Col>
            ))}
          </Row>
        </div>
      </Modal.Body>
    </Modal>
  );
}
