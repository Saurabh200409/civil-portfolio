import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const IMAGE_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif"]);
const VIDEO_EXTS = new Set([".mp4", ".webm", ".mov", ".m4v", ".ogg"]);

function listMediaFiles(dirPath, urlPrefix, allowedExts) {
  if (!fs.existsSync(dirPath)) return [];
  return fs
    .readdirSync(dirPath, { withFileTypes: true })
    .filter((entry) => entry.isFile() && allowedExts.has(path.extname(entry.name).toLowerCase()))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }))
    .map((name) => `${urlPrefix}/${encodeURIComponent(name)}`);
}

function scanMasterMedia(rootDir) {
  const masterDir = path.join(rootDir, "public", "master");
  const manifest = { engineerPhoto: "", projects: {} };
  if (!fs.existsSync(masterDir)) return manifest;

  const engineerImgs = listMediaFiles(
    path.join(masterDir, "engineer"),
    "/master/engineer",
    IMAGE_EXTS
  );
  if (engineerImgs.length > 0) {
    manifest.engineerPhoto = engineerImgs[0];
  }

  for (const entry of fs.readdirSync(masterDir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === "engineer") continue;
    const slug = entry.name;
    const projectDir = path.join(masterDir, slug);
    const base = `/master/${encodeURIComponent(slug)}`;

    const card = listMediaFiles(path.join(projectDir, "card"), `${base}/card`, IMAGE_EXTS);
    const gallery = [
      ...listMediaFiles(path.join(projectDir, "gallery"), `${base}/gallery`, IMAGE_EXTS),
      ...listMediaFiles(path.join(projectDir, "photos"), `${base}/photos`, IMAGE_EXTS),
    ];
    const video = [
      ...listMediaFiles(path.join(projectDir, "video"), `${base}/video`, VIDEO_EXTS),
      ...listMediaFiles(path.join(projectDir, "videos"), `${base}/videos`, VIDEO_EXTS),
    ];

    manifest.projects[slug] = { card, gallery, video };
  }

  return manifest;
}

function masterMediaPlugin() {
  const virtualId = "virtual:master-media";
  const resolvedId = "\0" + virtualId;
  let rootDir = process.cwd();

  return {
    name: "master-media-manifest",
    configResolved(config) {
      rootDir = config.root;
    },
    resolveId(id) {
      if (id === virtualId) return resolvedId;
    },
    load(id) {
      if (id !== resolvedId) return;
      const manifest = scanMasterMedia(rootDir);
      return `export default ${JSON.stringify(manifest)};`;
    },
    configureServer(server) {
      const masterDir = path.join(rootDir, "public", "master");
      server.watcher.add(masterDir);
      const reloadIfMasterChanged = (filePath) => {
        if (!filePath.startsWith(masterDir)) return;
        const mod = server.moduleGraph.getModuleById(resolvedId);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: "full-reload" });
      };
      server.watcher.on("add", reloadIfMasterChanged);
      server.watcher.on("unlink", reloadIfMasterChanged);
    },
  };
}

export default defineConfig({
  plugins: [react(), masterMediaPlugin()],
});
