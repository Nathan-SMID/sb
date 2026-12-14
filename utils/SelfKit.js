import fs from "fs";
import path from "path";
import axios from "axios";
import { cleanId } from "./ServerKit.js";

const DIR = path.join(process.cwd(), "data");
const timers = new Map();
const DEFAULT_FLAGS = {
  activity: true,
  antibot: false,
  antijoins: false,
  autoaccept: false,
  autobutton: false,
  autocompteur: false,
  autogw: false,
  autonotif: false,
  autoreact: false,
  hidescommands: false,
  hiberne: false,
  selfdel: false,
  selfreact: false,
  tagrotate: false,
};

export function durationMs(value) {
  const match = /^(\d+(?:\.\d+)?)\s*(ms|s|sec|seconde|secondes|m|min|minute|minutes|h|heure|heures|d|jour|jours)?$/i.exec(String(value || "").trim());
  if (!match) return 0;
  const unit = (match[2] || "s").toLowerCase();
  const factor = {
    ms: 1, s: 1000, sec: 1000, seconde: 1000, secondes: 1000,
    m: 60000, min: 60000, minute: 60000, minutes: 60000,
    h: 3600000, heure: 3600000, heures: 3600000,
    d: 86400000, jour: 86400000, jours: 86400000,
  }[unit];
  return Math.round(parseFloat(match[1]) * factor);
}

export function loadStore(name, fallback) {
  try {
    const raw = fs.readFileSync(path.join(DIR, name), "utf8") || "{}";
    return { ...fallback, ...JSON.parse(raw) };
  } catch (e) {
    return { ...fallback };
  }
}

export function saveStore(name, data) {
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(path.join(DIR, name), JSON.stringify(data, null, 2));
  return true;
}

export function getSelfConfig() {
  return loadStore("self-config.json", {
    flags: DEFAULT_FLAGS,
    aliases: {},
    customcmds: {},
    prefix2: null,
    language: "fr",
    theme: "dark",
    webhookColor: "#5865F2",
  });
}

export function setSelfConfig(patch) {
  const current = getSelfConfig();
  const next = { ...current, ...patch, flags: { ...current.flags, ...(patch.flags || {}) } };
  saveStore("self-config.json", next);
  return next;
}

export function setFlag(name, value) {
  const config = getSelfConfig();
  config.flags[name] = !!value;
  return setSelfConfig({ flags: config.flags });
}

export function bumpStat(name) {
  const data = loadStore("self-stats.json", { commands: {}, total: 0, startedAt: Date.now() });
  data.commands[name] = (data.commands[name] || 0) + 1;
  data.total = (data.total || 0) + 1;
  saveStore("self-stats.json", data);
  return data;
}

export function getStats() {
  return loadStore("self-stats.json", { commands: {}, total: 0, startedAt: Date.now() });
}

export function personalAlias(client, name) {
  const config = getSelfConfig();
  return config.aliases[name] || name;
}

export function customCommand(client, name) {
  return getSelfConfig().customcmds[name] || null;
}

export function secondaryPrefix() {
  return getSelfConfig().prefix2 || null;
}

export function ensureTimer(key, ms, run, immediate = false) {
  if (timers.has(key)) return false;
  const interval = Math.max(Number(ms) || 30000, 5000);
  if (immediate) Promise.resolve(run()).catch(() => {});
  timers.set(key, setInterval(() => Promise.resolve(run()).catch(() => {}), interval));
  return true;
}

export function stopTimer(key) {
  const timer = timers.get(key);
  if (timer) clearInterval(timer);
  timers.delete(key);
  return true;
}

export function stopAllSelfTimers() {
  for (const timer of timers.values()) clearInterval(timer);
  timers.clear();
  return true;
}

export function resolveUserArg(client, message, arg) {
  return message.mentions?.users?.first()
    || client.users.cache.get(cleanId(arg))
    || (arg ? null : message.author);
}

export async function postWebhook(url, payload) {
  if (!/^https:\/\/(canary\.|ptb\.)?discord(api)?\.com\/api\/webhooks\//i.test(url)) throw new Error("Webhook invalide");
  const response = await axios.post(url, payload, { timeout: 10000 });
  return response.status;
}

export function mask(value, visible = 6) {
  const text = String(value || "");
  if (text.length <= visible) return "•".repeat(text.length);
  return `${text.slice(0, visible)}${"•".repeat(Math.min(text.length - visible, 12))}`;
}

export async function sendLogEvent(type, payload = {}) {
  const logs = loadStore("logs.json", { webhook: null, types: {} });
  const configured = logs.types?.[type];
  if (configured === false) return false;
  const url = typeof configured === "string" ? configured : logs.webhook;
  if (!url) return false;
  const color = String(getSelfConfig().webhookColor || "#5865F2").replace("#", "");
  const embed = {
    title: String(type),
    color: parseInt(color.slice(0, 6), 16) || 0x5865F2,
    description: String(payload.description || "").slice(0, 1800),
    timestamp: new Date().toISOString(),
    fields: Array.isArray(payload.fields) ? payload.fields.slice(0, 10) : [],
  };
  try {
    await postWebhook(url, { embeds: [embed] });
    return true;
  } catch (e) {
    return false;
  }
}

export function startSelfAutomation(client) {
  const config = getSelfConfig();
  const flags = config.flags;

  if (flags.hiberne) {
    ensureTimer("hiberne", 60000, () => {
      try { client.user?.setStatus?.(client.user.presence?.status || "online"); } catch (e) {}
    });
  }

  const rotations = loadStore("status-rotations.json", { entries: [] });
  for (const entry of rotations.entries || []) {
    if (!entry.enabled || !entry.statuses?.length) continue;
    let cursor = entry.cursor || 0;
    ensureTimer(`status:${entry.id}`, durationMs(entry.delay) || 60000, () => {
      const status = entry.statuses[cursor++ % entry.statuses.length];
      client.user?.setStatus?.(status);
      entry.cursor = cursor;
    });
  }

  const guildRotations = loadStore("guild-rotations.json", { entries: [] });
  for (const entry of guildRotations.entries || []) {
    if (!entry.enabled || !entry.guildIds?.length) continue;
    let cursor = entry.cursor || 0;
    ensureTimer(`guild:${entry.id}`, durationMs(entry.delay) || 60000, () => {
      const id = entry.guildIds[cursor++ % entry.guildIds.length];
      const guild = client.guilds.cache.get(id);
      if (guild) client.user?.setActivity?.(guild.name, { type: "PLAYING" });
      entry.cursor = cursor;
    });
  }

  const tagRotation = loadStore("tag-rotation.json", { names: [], enabled: false, delay: "1h" });
  if (tagRotation.enabled && tagRotation.names?.length) {
    let cursor = tagRotation.cursor || 0;
    ensureTimer("tagrotate", durationMs(tagRotation.delay) || 3600000, () => {
      client.user?.setUsername?.(tagRotation.names[cursor++ % tagRotation.names.length]).catch?.(() => {});
      tagRotation.cursor = cursor;
    });
  }

  return true;
}

export { cleanId };
