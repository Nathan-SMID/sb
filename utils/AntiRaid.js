import fs from "fs";
import path from "path";
import { log, loadConfig } from "./functions.js";

const STATE_PATH = path.join(process.cwd(), "data", "antiraid.json");
const counts = new Map(); // authorId -> { msgs: number[], pings: number[] }

export function loadState() {
  try {
    if (!fs.existsSync(STATE_PATH)) return {};
    return JSON.parse(fs.readFileSync(STATE_PATH, "utf8") || "{}");
  } catch (e) {
    return {};
  }
}

export function saveState(state) {
  const dir = path.dirname(STATE_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2), "utf8");
}

function bump(userId, kind, windowSeconds) {
  if (!counts.has(userId)) counts.set(userId, { msgs: [], pings: [] });
  const entry = counts.get(userId);
  const cutoff = Date.now() - windowSeconds * 1000;
  entry[kind] = entry[kind].filter(t => t > cutoff);
  entry[kind].push(Date.now());
  return entry[kind].length;
}

export function checkMessage(client, message) {
  const state = loadState();
  const content = (message.content || "").toLowerCase();

  if (state.antieveryone && (content.includes("@everyone") || content.includes("@here"))) {
    return "anti-@everyone/@here";
  }

  const words = Array.isArray(state.antiinsulte) ? state.antiinsulte : [];
  for (const w of words) {
    if (!w) continue;
    if (content.includes(String(w).toLowerCase())) return "mot interdit: " + w;
  }

  const linkMode = state.antilink || "off";
  if (linkMode === "all" && /https?:\/\//i.test(message.content || "")) return "anti-lien (tous)";
  if (linkMode === "invite" && /(discord\.gg|discord\.com\/invite|discordapp\.com\/invite)/i.test(message.content || "")) return "anti-invite Discord";

  const mm = state.antimassmention || {};
  if (mm.enabled) {
    const total = (message.mentions?.users?.size || 0) + (message.mentions?.roles?.size || 0);
    if (total > (Number(mm.limit) || 5)) return "mass mention (" + total + ")";
  }

  const mp = state.antimassping || {};
  if (mp.enabled) {
    const n = bump(message.author.id, "pings", 5);
    if (n > (Number(mp.limit) || 5)) return "mass ping (" + n + "/5s)";
  }

  const sp = state.antispam || {};
  if (sp.enabled) {
    const n = bump(message.author.id, "msgs", Number(sp.window) || 5);
    if (n > (Number(sp.max) || 5)) return "spam (" + n + "/" + (Number(sp.window) || 5) + "s)";
  }

  return null;
}

export async function handleViolation(client, message, reason) {
  try { await message.delete(); } catch (e) {}
  log(`[ANTIRAID] ${message.author.tag} #${message.channel.name || message.channel.id}: ${reason}`, "warn");
  try {
    const cfg = loadConfig();
    const id = cfg.selfbot?.antiraid_dm;
    if (id) {
      const user = await client.users.fetch(id);
      await user.send(`[ANTIRAID] ${message.author.tag} dans #${message.channel.name || message.channel.id}: ${reason}`);
    }
  } catch (e) {}
}
