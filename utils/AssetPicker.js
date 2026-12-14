import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const IMAGE_RE = /\.(png|jpe?g|gif|webp|bmp|avif)$/i;
const MAX_SIZE = 8 * 1024 * 1024;

export function listAssetImages(folder) {
  const dir = path.join(ROOT, "assets", folder);
  if (!fs.existsSync(dir)) return [];

  return fs.readdirSync(dir, { withFileTypes: true })
    .filter(entry => entry.isFile() && IMAGE_RE.test(entry.name))
    .map(entry => path.join(dir, entry.name))
    .filter(file => {
      try {
        return fs.statSync(file).size <= MAX_SIZE;
      } catch {
        return false;
      }
    });
}

export function pickAssetImages(folder, count = 1) {
  const images = listAssetImages(folder);
  if (images.length < count) return [];

  for (let i = images.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [images[i], images[j]] = [images[j], images[i]];
  }

  return images.slice(0, count);
}
