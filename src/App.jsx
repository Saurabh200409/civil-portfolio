import { useEffect, useState } from "react";
import { Container, Row, Col } from "react-bootstrap";
import { engineer, projects } from "./data/projects";
import masterMedia from "virtual:master-media";
import SiteNavbar from "./components/SiteNavbar";
import ProjectDetailPage from "./components/ProjectDetailPage";
import {
  STORAGE_KEYS,
  createMediaItemsFromFiles,
  hydrateMediaItem,
  loadSavedPhotos,
  savePhotoEntry,
} from "./utils/photoStorage";

function getProjectMedia(project, extraGalleries) {
  const folderBundle =
    (project.folder && masterMedia?.projects?.[project.folder]) || {
      card: [],
      gallery: [],
      video: [],
    };

  const cardItems = [...folderBundle.card, project.image]
    .filter(Boolean)
    .map(hydrateMediaItem)
    .filter(Boolean);

  const galleryItems = [
    ...folderBundle.gallery,
    ...folderBundle.video,
    ...(project.gallery || []),
  ]
    .filter(Boolean)
    .map(hydrateMediaItem)
    .filter(Boolean);

  const uploaded = (extraGalleries[project.id] || [])
    .map(hydrateMediaItem)
    .filter(Boolean);

  const allGallery = [...galleryItems, ...uploaded];
  const coverMedia =
    cardItems[0] ||
    allGallery.find((m) => !m.isVideo) ||
    allGallery[0] ||
    null;

  return {
    coverMedia,
    galleryItems: allGallery,
  };
}

function smoothScrollToY(targetY, duration = 550) {
  const startY = window.scrollY;
  const diff = targetY - startY;
  if (Math.abs(diff) < 2) return;
  let startTime = null;
  const easeInOutCubic = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const step = (timestamp) => {
    if (!startTime) startTime = timestamp;
    const elapsed = timestamp - startTime;
    const progress = Math.min(elapsed / duration, 1);
    window.scrollTo(0, startY + diff * easeInOutCubic(progress));
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function getProjectIdFromHash() {
  const match = window.location.hash.match(/^#project-(\d+)$/);
  return match ? Number(match[1]) : null;
}

function ProjectCard({ project, coverMedia, onOpen }) {
  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onOpen(project.id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(project.id);
        }
      }}
      className="group h-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm hover:border-slate-300 hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 cursor-pointer flex flex-col"
    >
      {/* Top full-bleed photo/video with subtle hover lift & zoom */}
      <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-slate-100">
        {coverMedia ? (
          coverMedia.isVideo ? (
            <video
              src={coverMedia.url}
              muted
              playsInline
              loop
              autoPlay
              className="absolute inset-0 block min-h-full min-w-full h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
            />
          ) : (
            <img
              src={coverMedia.url}
              alt={project.title}
              className="absolute inset-0 block min-h-full min-w-full h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
            />
          )
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:14px_14px]">
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="text-slate-400"
              aria-hidden="true"
            >
              <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
            </svg>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/10" />
      </div>

      {/* Clean info below photo */}
      <div className="flex flex-1 flex-col p-5">
        <div>
          {/* Type & Area Header */}
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs sm:text-sm font-bold text-slate-800">
              {project.category}
            </span>
          </div>

          {/* Home / Project Name (Default Capital) */}
          <h3 className="text-lg sm:text-xl font-extrabold uppercase tracking-wide leading-snug text-slate-950 group-hover:text-slate-700 transition-colors m-0">
            {project.title}
          </h3>

          {/* Location */}
          <p className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-600 m-0">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-slate-400 shrink-0" aria-hidden="true">
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            {project.location}
          </p>

          {/* Plot & Built-up Area */}
          <div className="mt-3.5 grid grid-cols-2 gap-2.5 rounded-xl border border-slate-100 bg-slate-50/90 p-3">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Plot Area
              </div>
              <div className="mt-0.5 text-sm font-bold text-slate-900">
                {project.plotArea}
              </div>
            </div>
            <div className="border-l border-slate-200 pl-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Built-up
              </div>
              <div className="mt-0.5 text-sm font-bold text-slate-900">
                {project.builtArea}
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function App() {
  const [selectedId, setSelectedId] = useState(getProjectIdFromHash);
  const [uploadedEngineerPhoto, setUploadedEngineerPhoto] = useState("");
  const [extraGalleries, setExtraGalleries] = useState({});

  useEffect(() => {
    let active = true;
    loadSavedPhotos().then(({ engineerPhoto, projectGalleries }) => {
      if (!active) return;
      if (engineerPhoto) setUploadedEngineerPhoto(engineerPhoto);
      if (projectGalleries && Object.keys(projectGalleries).length > 0) {
        setExtraGalleries(projectGalleries);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setSelectedId(getProjectIdFromHash());
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const openProjectPage = (projectId) => {
    setSelectedId(projectId);
    window.history.pushState(null, "", `#project-${projectId}`);
    smoothScrollToY(0, 420);
  };

  const navigateToSection = (sectionId) => {
    setSelectedId(null);
    window.history.pushState(null, "", `#${sectionId}`);
    requestAnimationFrame(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 76;
        smoothScrollToY(Math.max(0, y), 600);
      } else {
        smoothScrollToY(0, 480);
      }
    });
  };

  const handleEngineerPhotoUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const file = files[0];
    if (file && file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      setUploadedEngineerPhoto(url);
      await savePhotoEntry(STORAGE_KEYS.engineerPhoto, { kind: "image", blob: file });
    }
    e.target.value = "";
  };

  const handleAddProjectPhotos = async (projectId, files) => {
    const newItems = createMediaItemsFromFiles(files);
    if (newItems.length === 0) return;
    setExtraGalleries((prev) => {
      const updated = {
        ...prev,
        [projectId]: [...(prev[projectId] || []), ...newItems],
      };
      savePhotoEntry(STORAGE_KEYS.projectGalleries, updated);
      return updated;
    });
  };

  const selectedProject = projects.find((p) => p.id === selectedId) || null;
  const selectedMedia = selectedProject
    ? getProjectMedia(selectedProject, extraGalleries)
    : null;
  const engineerPhoto =
    uploadedEngineerPhoto || masterMedia?.engineerPhoto || engineer.photo;

  return (
    <div className="bg-white text-slate-900 min-h-screen flex flex-col">
      <SiteNavbar
        brand={engineer.brand}
        activeSection={selectedProject ? "projects" : undefined}
        onNavigate={navigateToSection}
      />

      {selectedProject ? (
        <ProjectDetailPage
          project={selectedProject}
          coverMedia={selectedMedia.coverMedia}
          photos={selectedMedia.galleryItems}
          onBack={() => navigateToSection("projects")}
          onAddPhotos={handleAddProjectPhotos}
        />
      ) : (
        <main className="flex-1">
          {/* Home / Hero */}
          <header
            id="home"
            className="border-b border-slate-100 bg-gradient-to-b from-white via-white to-slate-50/60 pt-6 pb-12 md:pt-8 md:pb-16"
          >
            <Container>
              <Row className="align-items-center g-5">
                <Col lg={7}>
                  <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600 mb-4">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    {engineer.title} · {engineer.city}
                  </div>

                  <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-950 leading-[1.1]">
                    {engineer.name}
                  </h1>

                  <p className="mt-5 text-lg md:text-xl font-medium text-slate-700 leading-relaxed max-w-2xl">
                    {engineer.tagline}
                  </p>

                  <p className="mt-3 text-base text-slate-600 leading-relaxed max-w-xl">
                    {engineer.about}
                  </p>

                  <div className="mt-8 inline-flex items-center gap-4 rounded-2xl border border-slate-200 border-l-4 border-l-slate-900 bg-white px-6 py-4 shadow-sm hover:shadow-md transition-shadow">
                    <span className="text-4xl font-extrabold tracking-tight text-slate-950 leading-none">
                      {engineer.experience}+
                    </span>
                    <span className="h-8 w-px bg-slate-200" aria-hidden="true" />
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-700 leading-snug">
                      Years
                      <br />
                      Experience
                    </div>
                  </div>
                </Col>

                {/* Right Side: Engineer Photo */}
                <Col lg={5}>
                  <div className="mx-auto max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="group relative aspect-[4/5] w-full overflow-hidden bg-slate-50">
                      {engineerPhoto ? (
                        <>
                          <img
                            src={engineerPhoto}
                            alt={engineer.name}
                            className="absolute inset-0 block h-full w-full object-cover object-top"
                          />
                          <label className="absolute bottom-3 right-3 z-10 cursor-pointer rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-sm border border-slate-200 opacity-0 group-hover:opacity-100 transition-opacity">
                            Change Photo
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={handleEngineerPhotoUpload}
                            />
                          </label>
                        </>
                      ) : (
                        <label className="absolute inset-0 flex h-full w-full cursor-pointer flex-col items-center justify-center border-2 border-dashed border-slate-300 p-6 text-center hover:border-slate-400 hover:bg-slate-100/60 transition">
                          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-white border border-slate-200 text-slate-500 shadow-sm">
                            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                              <circle cx="12" cy="7" r="4" />
                            </svg>
                          </div>
                          <span className="text-sm font-semibold text-slate-800">
                            Add Engineer Photo
                          </span>
                          <span className="mt-1 text-xs text-slate-500 max-w-[220px]">
                            Click here to upload a portrait, or set engineer.photo in projects.js
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleEngineerPhotoUpload}
                          />
                        </label>
                      )}
                    </div>
                  </div>
                </Col>
              </Row>
            </Container>
          </header>

          {/* Projects */}
          <section id="projects" className="py-16 md:py-20 bg-white">
            <Container>
              <div className="mb-10">
                <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-950 m-0">
                  Residential Projects
                </h2>
              </div>

              <Row className="g-4">
                {projects.map((project) => {
                  const { coverMedia } = getProjectMedia(project, extraGalleries);
                  return (
                    <Col key={project.id} sm={6} lg={4}>
                      <ProjectCard
                        project={project}
                        coverMedia={coverMedia}
                        onOpen={openProjectPage}
                      />
                    </Col>
                  );
                })}
              </Row>
            </Container>
          </section>

          {/* About & Services */}
          <section id="about" className="border-y border-slate-200/80 bg-slate-50/70 py-16 md:py-20">
            <Container>
              <Row className="g-5 align-items-start">
                <Col md={6}>
                  <h2 className="text-3xl font-bold tracking-tight text-slate-950 mb-4">
                    About {engineer.brand}
                  </h2>
                  <p className="text-slate-600 leading-relaxed mb-4">
                    Led by <strong className="text-slate-900">{engineer.name}</strong>, {engineer.brand} delivers end-to-end civil engineering and residential execution across {engineer.city}.
                  </p>
                  <p className="text-slate-600 leading-relaxed">
                    {engineer.about}
                  </p>
                </Col>

                <Col md={6}>
                  <h3 className="text-xl font-bold text-slate-950 mb-4">
                    Our Services
                  </h3>
                  <ul className="space-y-2.5 list-none p-0 m-0">
                    {engineer.services.map((service) => (
                      <li
                        key={service}
                        className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-sm"
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-900">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                            <path d="M20 6 9 17l-5-5" />
                          </svg>
                        </span>
                        {service}
                      </li>
                    ))}
                  </ul>
                </Col>
              </Row>
            </Container>
          </section>

          {/* Contact */}
          <section id="contact" className="py-16 md:py-20 bg-white">
            <Container>
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-8 md:p-12">
                <Row className="align-items-center g-4">
                  <Col lg={7}>
                    <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1">
                      Contact
                    </p>
                    <h2 className="text-3xl font-bold tracking-tight text-slate-950 mb-2">
                      Start Your Project
                    </h2>
                    <p className="text-slate-600 leading-relaxed m-0 max-w-xl">
                      Planning a custom bungalow, row house development, or structural consultation? Get in touch for site visits, floor plans, and detailed project estimates.
                    </p>
                  </Col>
                  <Col lg={5}>
                    <div className="flex flex-wrap lg:justify-end gap-3">
                      <a
                        href={`tel:${engineer.phone}`}
                        className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white no-underline shadow-sm hover:bg-slate-800 transition-all"
                      >
                        Call {engineer.phone}
                      </a>
                      <a
                        href={`mailto:${engineer.email}`}
                        className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 no-underline hover:bg-slate-100 transition-all"
                      >
                        {engineer.email}
                      </a>
                    </div>
                  </Col>
                </Row>
              </div>
            </Container>
          </section>
        </main>
      )}

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} {engineer.brand} · {engineer.name} · {engineer.city}
      </footer>
    </div>
  );
}
