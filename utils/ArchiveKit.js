import fs from "fs";
import path from "path";
import crypto from "crypto";

const DATA = path.join(process.cwd(), "data");
const ARCHIVES = path.join(DATA, "archives");
const BACKUPS = path.join(DATA, "backups");

function ensure(dir) {
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

const shortId = () => `${Date.now().toString(36)}${crypto.randomBytes(3).toString("hex")}`;
const safe = (value) => String(value || "x").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40) || "x";

export function createArchive(payload, messages) {
  const dir = ensure(ARCHIVES);
  const id = shortId();
  const file = path.join(dir, `${id}.json`);
  fs.writeFileSync(file, JSON.stringify({
    id,
    createdAt: Date.now(),
    ...payload,
    count: messages.length,
    messages,
  }, null, 2));
  return { id, file, count: messages.length };
}

export function listArchives(gid = null) {
  ensure(ARCHIVES);
  return fs.readdirSync(ARCHIVES)
    .filter((f) => f.endsWith(".json"))
    .map((f) => {
      try {
        const data = JSON.parse(fs.readFileSync(path.join(ARCHIVES, f), "utf8"));
        return { id: data.id || f.replace(/\.json$/, ""), file: f, ...data };
      } catch {
        return null;
      }
    })
    .filter((a) => a && (!gid || !a.guildId || a.guildId === gid))
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

export function findArchive(id) {
  const name = `${safe(id)}.json`;
  const file = path.join(ARCHIVES, name);
  if (!fs.existsSync(file)) return null;
  try { return { ...JSON.parse(fs.readFileSync(file, "utf8")), file }; }
  catch { return null; }
}

export function deleteArchive(id) {
  const file = path.join(ARCHIVES, `${safe(id)}.json`);
  if (!fs.existsSync(file)) return false;
  fs.unlinkSync(file);
  return true;
}

export function normalizeArchiveMessage(m) {
  return {
    id: m.id,
    authorId: m.author?.id || null,
    authorTag: m.author?.tag || m.author?.username || "inconnu",
    content: String(m.content || "").slice(0, 2000),
    createdAt: m.createdAt?.toISOString?.() || null,
    pinned: !!m.pinned,
  };
}

export function createBackup(label = "manuel") {
  const root = ensure(BACKUPS);
  const id = shortId();
  const dir = path.join(root, id);
  ensure(dir);

  const files = [];
  if (fs.existsSync(DATA)) {
    for (const name of fs.readdirSync(DATA)) {
      if (name === "backups" || name === "archives" || name === "dumps") continue;
      const file = path.join(DATA, name);
      if (!fs.statSync(file).isFile()) continue;
      files.push({ name, source: file });
    }
  }

  const configPath = path.join(process.cwd(), "config.yaml");
  if (fs.existsSync(configPath)) files.push({ name: "config.yaml", source: configPath });

  for (const entry of files) {
    try { fs.copyFileSync(entry.source, path.join(dir, entry.name)); }
    catch { /* fichier sauté */ }
  }

  const manifest = {
    id,
    label: String(label).slice(0, 120),
    createdAt: Date.now(),
    count: files.length,
    files: files.map((entry) => {
      const target = path.join(dir, entry.name);
      const content = fs.readFileSync(target);
      return { name: entry.name, size: content.length, sha256: crypto.createHash("sha256").update(content).digest("hex") };
    }),
  };
  fs.writeFileSync(path.join(dir, "manifest.json"), JSON.stringify(manifest, null, 2));
  return manifest;
}

export function listBackups() {
  const root = ensure(BACKUPS);
  return fs.readdirSync(root)
    .map((id) => {
      try {
        return JSON.parse(fs.readFileSync(path.join(root, id, "manifest.json"), "utf8"));
      } catch { return null; }
    })
    .filter(Boolean)
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

export function findBackup(id) {
  const dir = path.join(BACKUPS, safe(id));
  const file = path.join(dir, "manifest.json");
  if (!fs.existsSync(file)) return null;
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch { return null; }
}

export function deleteBackup(id) {
  const dir = path.join(BACKUPS, safe(id));
  if (!fs.existsSync(dir)) return false;
  fs.rmSync(dir, { recursive: true, force: true });
  return true;
}

export { ARCHIVES, BACKUPS };
