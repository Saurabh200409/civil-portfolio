import { useEffect, useState } from "react";
import { Container, Row, Col } from "react-bootstrap";
import { engineer, projects, PROJECT_CATEGORIES } from "./data/projects";
import SiteNavbar from "./components/SiteNavbar";
import ProjectModal from "./components/ProjectModal";

const STORAGE_KEYS = {
  engineerPhoto: "livora_engineer_photo",
  projectGalleries: "livora_project_galleries",
};

function readFilesAsDataUrls(files) {
  return Promise.all(
    files.map(
      (file) =>
        new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
          reader.onerror = () => resolve("");
          reader.readAsDataURL(file);
        })
    )
  ).then((urls) => urls.filter(Boolean));
}

function getProjectPhotos(project, extraGalleries) {
  const staticPhotos = [project.image, ...(project.gallery || [])].filter(Boolean);
  const uploaded = extraGalleries[project.id] || [];
  return [...staticPhotos, ...uploaded];
}

function ProjectThumbnail({ project, photoCount, coverPhoto }) {
  return (
    <div className="relative h-56 w-full overflow-hidden bg-slate-50 border-b border-slate-100">
      {coverPhoto ? (
        <img
          src={coverPhoto}
          alt={project.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full w-full flex-col justify-between p-4 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:16px_16px]">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 border border-slate-200 shadow-sm">
              {project.category}
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-500">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
              <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" />
            </svg>
            <span className="text-xs font-medium">Open folder to view &amp; add photos</span>
          </div>
        </div>
      )}

      {coverPhoto && (
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-sm">
          {project.category}
        </span>
      )}

      <span className="absolute right-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-medium text-slate-600 shadow-sm border border-slate-200/70">
        {photoCount} {photoCount === 1 ? "Photo" : "Photos"}
      </span>
    </div>
  );
}

export default function App() {
  const [filter, setFilter] = useState("All");
  const [selectedId, setSelectedId] = useState(null);
  const [uploadedEngineerPhoto, setUploadedEngineerPhoto] = useState("");
  const [extraGalleries, setExtraGalleries] = useState({});

  useEffect(() => {
    try {
      const savedPhoto = localStorage.getItem(STORAGE_KEYS.engineerPhoto);
      if (savedPhoto) setUploadedEngineerPhoto(savedPhoto);
      const savedGalleries = localStorage.getItem(STORAGE_KEYS.projectGalleries);
      if (savedGalleries) setExtraGalleries(JSON.parse(savedGalleries));
    } catch {
      // Ignore storage read errors
    }
  }, []);

  const handleEngineerPhotoUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const [dataUrl] = await readFilesAsDataUrls([files[0]]);
    if (dataUrl) {
      setUploadedEngineerPhoto(dataUrl);
      try {
        localStorage.setItem(STORAGE_KEYS.engineerPhoto, dataUrl);
      } catch {
        // Ignore storage quota errors
      }
    }
    e.target.value = "";
  };

  const handleAddProjectPhotos = async (projectId, files, onComplete) => {
    const newUrls = await readFilesAsDataUrls(files);
    if (newUrls.length === 0) return;
    setExtraGalleries((prev) => {
      const updated = {
        ...prev,
        [projectId]: [...(prev[projectId] || []), ...newUrls],
      };
      try {
        localStorage.setItem(STORAGE_KEYS.projectGalleries, JSON.stringify(updated));
      } catch {
        // Ignore storage quota errors
      }
      return updated;
    });
    if (onComplete) onComplete();
  };

  const shownProjects = projects.filter(
    (p) => filter === "All" || p.category === filter
  );
  const selectedProject = projects.find((p) => p.id === selectedId) || null;
  const engineerPhoto = uploadedEngineerPhoto || engineer.photo;

  return (
    <div className="bg-white text-slate-900 min-h-screen">
      <SiteNavbar brand={engineer.brand} phone={engineer.phone} />

      {/* Home / Hero */}
      <header
        id="home"
        className="border-b border-slate-100 bg-gradient-to-b from-white via-white to-slate-50/60 py-14 md:py-20"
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
              <p className="mt-2 text-sm font-medium text-slate-500">
                {engineer.qualification}
              </p>

              <p className="mt-5 text-lg md:text-xl font-medium text-slate-700 leading-relaxed max-w-2xl">
                {engineer.tagline}
              </p>

              <p className="mt-3 text-base text-slate-600 leading-relaxed max-w-xl">
                {engineer.about}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#projects"
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white no-underline shadow-sm hover:bg-slate-800 hover:-translate-y-0.5 transition-all"
                >
                  View Projects
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                </a>
                <a
                  href="#contact"
                  className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 no-underline hover:bg-slate-50 hover:border-slate-400 transition-all"
                >
                  Schedule Consultation
                </a>
              </div>

              <div className="mt-10 grid grid-cols-3 gap-3 max-w-lg">
                {[
                  [`${engineer.experience}+`, "Years Experience"],
                  [projects.filter((p) => p.category === "Row House").length, "Row House Projects"],
                  [projects.filter((p) => p.category === "Bungalow").length, "Bungalow Projects"],
                ].map(([value, label]) => (
                  <div
                    key={label}
                    className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm"
                  >
                    <div className="text-2xl font-extrabold text-slate-950">{value}</div>
                    <div className="text-xs font-medium text-slate-500 mt-0.5">{label}</div>
                  </div>
                ))}
              </div>
            </Col>

            {/* Right Side: Engineer Photo */}
            <Col lg={5}>
              <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                <div className="group relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-slate-50">
                  {engineerPhoto ? (
                    <>
                      <img
                        src={engineerPhoto}
                        alt={engineer.name}
                        className="h-full w-full object-cover"
                      />
                      <label className="absolute bottom-3 right-3 cursor-pointer rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-sm border border-slate-200 opacity-0 group-hover:opacity-100 transition-opacity">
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
                    <label className="flex h-full w-full cursor-pointer flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:border-slate-400 hover:bg-slate-100/60 transition">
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
                <div className="px-2 pt-3 pb-1 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{engineer.name}</div>
                    <div className="text-xs text-slate-500">{engineer.city}</div>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                    Principal Engineer
                  </span>
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </header>

      {/* Projects */}
      <section id="projects" className="py-16 md:py-20 bg-white">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1">
                Portfolio
              </p>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-950 m-0">
                Featured Projects
              </h2>
            </div>

            <div className="inline-flex flex-wrap gap-2 rounded-xl bg-slate-100 p-1.5">
              {PROJECT_CATEGORIES.map((category) => {
                const active = filter === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setFilter(category)}
                    className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all ${
                      active
                        ? "bg-white text-slate-950 shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          {shownProjects.length === 0 ? (
            <p className="text-slate-500">No projects found in this category yet.</p>
          ) : (
            <Row className="g-4">
              {shownProjects.map((project) => {
                const projectPhotos = getProjectPhotos(project, extraGalleries);
                return (
                  <Col key={project.id} md={6} lg={6}>
                    <article
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedId(project.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedId(project.id);
                        }
                      }}
                      className="group h-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200 cursor-pointer flex flex-col"
                    >
                      <ProjectThumbnail
                        project={project}
                        photoCount={projectPhotos.length}
                        coverPhoto={projectPhotos[0] || ""}
                      />

                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-500 mb-1.5">
                            <span>{project.location}</span>
                            <span>{project.year}</span>
                          </div>
                          <h3 className="text-xl font-bold text-slate-900 group-hover:text-slate-700 transition-colors">
                            {project.title}
                          </h3>
                          <p className="mt-2 text-sm text-slate-600 leading-relaxed line-clamp-2">
                            {project.description}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-sm">
                          <span className="font-medium text-slate-700">{project.area}</span>
                          <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                            Open Folder
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M5 12h14" />
                              <path d="m12 5 7 7-7 7" />
                            </svg>
                          </span>
                        </div>
                      </div>
                    </article>
                  </Col>
                );
              })}
            </Row>
          )}
        </Container>
      </section>

      {/* About & Services */}
      <section id="about" className="border-y border-slate-200/80 bg-slate-50/70 py-16 md:py-20">
        <Container>
          <Row className="g-5 align-items-start">
            <Col md={6}>
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1">
                Practice
              </p>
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
                Core Engineering Services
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

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} {engineer.brand} · {engineer.name} · {engineer.city}
      </footer>

      <ProjectModal
        project={selectedProject}
        photos={selectedProject ? getProjectPhotos(selectedProject, extraGalleries) : []}
        onClose={() => setSelectedId(null)}
        onAddPhotos={handleAddProjectPhotos}
      />
    </div>
  );
}
