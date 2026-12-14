import fs from "fs";
import path from "path";
import { robApi, short } from "./RobKit.js";
import { cleanId } from "./FriendKit.js";

const DATA_DIR = path.join(process.cwd(), "data");
const timers = new Map();

export function readJson(name, fallback) {
  try {
    const raw = fs.readFileSync(path.join(DATA_DIR, name), "utf8") || "{}";
    return { ...fallback, ...JSON.parse(raw) };
  } catch (e) {
    return { ...fallback };
  }
}

export function writeJson(name, data) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(path.join(DATA_DIR, name), JSON.stringify(data, null, 2));
  return true;
}

export function durationMs(value) {
  const match = /^(\d+(?:\.\d+)?)([smhd]?)$/i.exec(String(value || "").trim());
  if (!match) return 0;
  const unit = { "": 1000, s: 1000, m: 60000, h: 3600000, d: 86400000 }[match[2].toLowerCase()];
  return Math.round(parseFloat(match[1]) * unit);
}

export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[ch]));
}

export function orderedGuilds(client) {
  return [...client.guilds.cache.values()].sort((a, b) => a.name.localeCompare(b.name, "fr"));
}

export function resolveGuild(client, arg) {
  const id = cleanId(arg);
  if (id) return client.guilds.cache.get(id) || null;
  const query = String(arg || "").toLowerCase();
  return client.guilds.cache.find(g => g.name.toLowerCase() === query) || null;
}

export function extractId(value) {
  const raw = String(value || "");
  const urlMatch = /(?:channels|invite)\/(\d{15,20})/.exec(raw) || /guilds\/(\d{15,20})/.exec(raw);
  return urlMatch ? urlMatch[1] : (cleanId(raw) || null);
}

export function resolveChannel(client, message, arg) {
  const id = extractId(arg);
  return message.mentions?.channels?.first()
    || (id && client.channels.cache.get(id))
    || (id && message.guild?.channels?.cache?.get(id))
    || (arg ? null : message.channel);
}

export async function fetchGuild(client, id) {
  const response = await robApi(client, "GET", `/guilds/${id}?with_counts=true`);
  if (response.status < 200 || response.status >= 300) throw new Error(`HTTP ${response.status}`);
  return response.data;
}

export async function createInvite(client, channelId, options = {}) {
  const response = await robApi(client, "POST", `/channels/${channelId}/invites`, {
    max_age: 0,
    max_uses: 0,
    temporary: false,
    unique: true,
    ...options,
  });
  if (response.status < 200 || response.status >= 300) throw new Error(`HTTP ${response.status}`);
  return response.data;
}

export async function getBoostSlots(client) {
  const routes = [
    "/users/@me/guilds/premium/subscription-slots",
    "/users/@me/guilds/premium/subscriptions",
  ];
  let last = 0;
  for (const route of routes) {
    const response = await robApi(client, "GET", route);
    last = response.status;
    if (response.status < 200 || response.status >= 300) continue;
    const raw = response.data;
    const list = Array.isArray(raw) ? raw : (raw?.slots || raw?.subscriptions || raw?.guilds || raw?.data || []);
    const slots = (Array.isArray(list) ? list : Object.values(list))
      .map(slot => ({
        id: slot?.id || slot?.slot_id || null,
        guildId: slot?.guild_id || null,
        cooldownEndsAt: slot?.cooldown_ends_at || null,
        raw: slot,
      }))
      .filter(slot => slot.id);
    return slots;
  }
  throw new Error(`HTTP ${last}`);
}

async function tryBoostRoutes(client, attempts) {
  let last = 0;
  for (const [method, route, body] of attempts) {
    try {
      const response = await robApi(client, method, route, body);
      last = response.status;
      if (response.status >= 200 && response.status < 300) return response.data;
    } catch (e) {
      last = e.message;
    }
  }
  throw new Error(`HTTP ${last}`);
}

export function applyBoostSlot(client, slotId, guildId) {
  const base = `/users/@me/guilds/premium/subscription-slots/${slotId}`;
  return tryBoostRoutes(client, [
    ["PUT", base, { guild_id: guildId }],
    ["PATCH", base, { guild_id: guildId }],
    ["POST", base, { guild_id: guildId }],
  ]);
}

export function cancelBoostSlot(client, slotId) {
  const base = `/users/@me/guilds/premium/subscription-slots/${slotId}`;
  return tryBoostRoutes(client, [
    ["POST", `${base}/cancel`, {}],
    ["DELETE", base],
  ]);
}

export function sendHtml(message, filename, body) {
  const dir = path.join(DATA_DIR, "exports");
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, filename.endsWith(".html") ? filename : `${filename}.html`);
  fs.writeFileSync(file, `<!doctype html><html lang="fr"><meta charset="utf-8"><title>${escapeHtml(filename)}</title><style>body{background:#2b2d31;color:#dbdee1;font:14px sans-serif;padding:20px}table{border-collapse:collapse}td,th{border:1px solid #4e5058;padding:4px 8px}th{background:#313338}h1,h2{color:#f2f3f5}li{margin:2px 0}.ok{color:#23a559}</style>${body}</html>`);
  return message.channel.send({ files: [file] });
}

export function paginate(lines, page, perPage = 20) {
  const total = Math.max(1, Math.ceil(lines.length / perPage));
  const current = Math.min(Math.max(parseInt(page, 10) || 1, 1), total);
  return { lines: lines.slice((current - 1) * perPage, current * perPage), page: current, total };
}

export function formatPage(lines, page, total, hint) {
  const footer = total > 1 ? [`> Page ${page}/${total}`, `> ${hint} ${page + 1}`] : [];
  return ["> " + lines.join("\n> "), ...footer].join("\n");
}

export function loadAutobump() {
  const data = readJson("autobump.json", { entries: [] });
  return { entries: Array.isArray(data.entries) ? data.entries : [] };
}

export function saveAutobump(data) {
  return writeJson("autobump.json", data);
}

export function loadAutostats() {
  const data = readJson("autostat.json", { entries: [] });
  return { entries: Array.isArray(data.entries) ? data.entries : [] };
}

export function saveAutostats(data) {
  return writeJson("autostat.json", data);
}

export function loadAutoleave() {
  const data = readJson("autoleave.json", { enabled: false, delay: 60, whitelist: [] });
  return { enabled: !!data.enabled, delay: Math.max(Number(data.delay) || 60, 5), whitelist: Array.isArray(data.whitelist) ? data.whitelist : [] };
}

export function saveAutoleave(data) {
  return writeJson("autoleave.json", data);
}

function ensureTimer(key, interval, run) {
  if (timers.has(key)) return false;
  const timer = setInterval(() => Promise.resolve(run()).catch(() => {}), Math.max(interval, 5) * 1000);
  timers.set(key, timer);
  return true;
}

export function stopTimer(key) {
  const timer = timers.get(key);
  if (timer) clearInterval(timer);
  timers.delete(key);
  return true;
}

export function startAutobump(client) {
  const data = loadAutobump();
  for (const entry of data.entries) {
    if (!entry.enabled) continue;
    ensureTimer(`bump:${entry.channelId}`, entry.cooldown || 720, async () => {
      const channel = client.channels.cache.get(entry.channelId);
      if (channel?.send) await channel.send(entry.bot || "!bump");
    });
  }
  return true;
}

export function restartAutobump(client, channelId) {
  stopTimer(`bump:${channelId}`);
  startAutobump(client);
  return true;
}

export function startAutostats(client) {
  const data = loadAutostats();
  for (const entry of data.entries) {
    if (!entry.enabled) continue;
    ensureTimer(`stat:${entry.roleId}`, entry.cooldown || 300, async () => {
      const channel = client.channels.cache.get(entry.channelId);
      const guild = client.guilds.cache.get(entry.guildId);
      if (!channel?.send || !guild) return;
      const members = [...guild.members.cache.values()].filter(m => m.roles?.cache?.has(entry.roleId) || m._roles?.includes(entry.roleId));
      if (!members.length) return;
      await channel.send(`s?u ${members.map(m => m.id).join(" ")}`);
    });
  }
  return true;
}

export function restartAutostats(client, roleId) {
  stopTimer(`stat:${roleId}`);
  startAutostats(client);
  return true;
}

export function stopAllServerTimers() {
  for (const timer of timers.values()) clearInterval(timer);
  timers.clear();
  return true;
}

export { cleanId, short };
