import axios from "axios";
import fs from "fs";
import path from "path";
import { loadConfig } from "./functions.js";

const DATA_DIR = path.join(process.cwd(), "data");

const TYPE_NAMES = {
  0: "PLAYING",
  1: "STREAMING",
  2: "LISTENING",
  3: "WATCHING",
  4: "CUSTOM",
  5: "COMPETING",
};

const TYPE_IDS = {
  PLAYING: 0,
  STREAMING: 1,
  LISTENING: 2,
  WATCHING: 3,
  CUSTOM: 4,
  COMPETING: 5,
};

function requestHeaders(client) {
  const props = {
    os: "windows",
    browser: "Discord Client",
    client_build_number: 127693,
    release_channel: "stable",
    client_version: "0.0.309",
  };

  return {
    Authorization: client.token,
    "Content-Type": "application/json",
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0.0.0 Safari/537.36",
    "Accept-Language": "fr-FR,fr;q=0.9,en-US;q=0.8",
    "X-Super-Properties": Buffer.from(JSON.stringify(props)).toString("base64"),
  };
}

function endpoint(client, route) {
  const version = loadConfig()?.api?.version || "v9";
  return `https://discord.com/api/${version}${route}`;
}

export async function robApi(client, method, route, body) {
  return axios({
    method,
    url: endpoint(client, route),
    headers: requestHeaders(client),
    data: body,
    timeout: 15000,
    validateStatus: () => true,
  });
}

async function tryRoutes(client, attempts) {
  let last = null;
  for (const attempt of attempts) {
    try {
      const res = await robApi(client, attempt.method || "GET", attempt.route, attempt.body);
      if (res.status >= 200 && res.status < 300) return res.data;
      last = new Error(`HTTP ${res.status}`);
    } catch (e) {
      last = e;
    }
  }
  if (last) throw last;
  return null;
}

export function short(value, max = 400) {
  const str = String(value ?? "");
  return str.length > max ? `${str.slice(0, max - 3)}...` : str;
}

function pick(object, keys) {
  const out = {};
  for (const key of keys) {
    if (object[key] !== undefined) out[key] = object[key];
  }
  return out;
}

function extractClan(data, user) {
  const raw = user.clan ?? data.clan ?? user.clan_tag ?? data.clan_tag ?? user.guild_tag ?? data.guild_tag ?? user.tag_data ?? data.tag_data;
  if (!raw) return "";
  if (typeof raw === "string") return raw;
  return String(raw.tag ?? raw.name ?? raw.clan_tag ?? raw.guild_tag ?? "");
}

function extractHouse(flags, data, user) {
  const explicit = user.hypesquad ?? data.hypesquad ?? user.house ?? data.house;
  if (typeof explicit === "number") return explicit;
  if (typeof explicit === "string") {
    const key = explicit.toUpperCase();
    if (key === "BRAVERY") return 1;
    if (key === "BRILLIANCE") return 2;
    if (key === "BALANCE") return 3;
  }
  const bits = Number(flags || 0);
  if (bits & 64) return 1;
  if (bits & 128) return 2;
  if (bits & 256) return 3;
  return null;
}

export function normalizeProfile(data) {
  const user = data?.user || data || {};
  const flags = Number(user.flags ?? data?.flags ?? 0);
  const activities = user.activities ?? data?.activities ?? user.presence?.activities ?? data?.presence?.activities ?? [];
  const activity = user.activity ?? data?.activity ?? activities.find(a => a && (a.name || a.application_id)) ?? null;

  return {
    id: user.id ?? data?.id ?? null,
    username: user.username ?? data?.username ?? "",
    tag: user.tag ?? (user.discriminator && user.discriminator !== "0" ? `${user.username}#${user.discriminator}` : user.username) ?? "",
    bio: user.bio ?? data?.bio ?? "",
    accent_color: user.accent_color ?? data?.accent_color ?? null,
    banner_color: user.banner_color ?? data?.banner_color ?? null,
    banner: user.banner ?? data?.banner ?? null,
    pronouns: user.pronouns ?? data?.pronouns ?? "",
    clanTag: extractClan(data || {}, user),
    house: extractHouse(flags, data || {}, user),
    flags,
    activities,
    activity,
    raw: data,
  };
}

export async function getProfile(client, id) {
  const data = await tryRoutes(client, [
    { route: `/users/${id}/profile?with_mutual_guilds=true` },
    { route: `/users/${id}?with_mutual_guilds=true` },
    { route: `/users/${id}` },
  ]);
  return normalizeProfile(data);
}

export async function getSafetyHub(client) {
  return tryRoutes(client, [
    { route: "/users/@me/safety-hub" },
    { route: "/users/@me/safety" },
    { route: "/safety-hub/users/@me" },
    { route: "/users/@me/settings" },
    { route: "/users/@me" },
  ]);
}

export async function patchProfile(client, body) {
  const base = pick(body, ["bio", "accent_color", "banner_color", "banner"]);
  const profile = pick(body, ["pronouns", "clan_tag", "clan"]);
  const attempts = [];

  if (Object.keys(base).length) attempts.push({ method: "PATCH", route: "/users/@me", body: base });
  if (Object.keys(profile).length) attempts.push({ method: "PATCH", route: "/users/@me/profile", body: profile });
  if (!attempts.length) attempts.push({ method: "PATCH", route: "/users/@me/profile", body });

  let last = null;
  for (const attempt of attempts) {
    const res = await robApi(client, attempt.method, attempt.route, attempt.body);
    if (res.status >= 200 && res.status < 300) return res.data;
    last = new Error(`HTTP ${res.status}`);
  }
  throw last || new Error("PATCH indisponible");
}

export async function setHouse(client, houseId) {
  if (!houseId) {
    const res = await robApi(client, "DELETE", "/hypesquad/online");
    if (res.status >= 200 && res.status < 300) return true;
    throw new Error(`HTTP ${res.status}`);
  }
  const res = await robApi(client, "POST", "/hypesquad/online", { house_id: houseId });
  if (res.status >= 200 && res.status < 300) return true;
  throw new Error(`HTTP ${res.status}`);
}

export function normalizeActivity(raw) {
  if (!raw) return null;
  const rawType = raw.type;
  const type = typeof rawType === "number" ? (TYPE_NAMES[rawType] || "PLAYING") : String(rawType || "PLAYING").toUpperCase();
  const assets = raw.assets || {};

  return {
    type,
    name: raw.name || "Activité",
    details: raw.details || "",
    state: raw.state || "",
    url: raw.url || "",
    application_id: raw.application_id ?? raw.application?.id ?? null,
    sync_id: raw.sync_id || null,
    session_id: raw.session_id || null,
    timestamps: raw.timestamps || {},
    assets: {
      large_image: typeof assets.large_image === "object" ? assets.large_image.id : assets.large_image,
      large_text: assets.large_text || "",
      small_image: typeof assets.small_image === "object" ? assets.small_image.id : assets.small_image,
      small_text: assets.small_text || "",
    },
    party: raw.party || {},
    buttons: Array.isArray(raw.buttons) ? raw.buttons.slice(0, 2) : [],
  };
}

export async function getActivities(client, id) {
  if (!id) return [];
  const found = [];
  const push = raw => {
    const clean = normalizeActivity(raw);
    if (clean && !found.some(a => a.name === clean.name && a.details === clean.details && a.state === clean.state)) found.push(clean);
  };

  try {
    const profile = await getProfile(client, id);
    for (const activity of profile.activities || []) push(activity);
    if (profile.activity) push(profile.activity);
  } catch (e) {}

  const cached = client.users?.cache?.get(id);
  for (const activity of cached?.presence?.activities || cached?.activities || []) push(activity);

  for (const guild of client.guilds?.cache?.values?.() || []) {
    const member = guild.members?.cache?.get(id);
    for (const activity of member?.presence?.activities || []) push(activity);
  }

  if (client.user?.id === id) {
    for (const activity of client.user.presence?.activities || []) push(activity);
  }

  return found;
}

export function isSpotifyActivity(activity) {
  if (!activity) return false;
  const type = String(activity.type || "").toUpperCase();
  const name = String(activity.name || "").toLowerCase();
  return type === "LISTENING" && (name.includes("spotify") || Boolean(activity.sync_id) || Boolean(activity.session_id));
}

function rpcConfigFromActivity(activity, applicationId) {
  const party = activity.party || {};
  return {
    type: String(activity.type || "PLAYING").toUpperCase(),
    name: activity.name || "RPC",
    details: activity.details || "",
    state: activity.state || "",
    url: activity.url || "",
    party: {
      id: party.id || "",
      current: Array.isArray(party.current) ? party.current[0] : party.current,
      max: Array.isArray(party.max) ? party.max[0] : party.max,
    },
    timestamps: activity.timestamps || {},
    assets: activity.assets || {},
    buttons: activity.buttons || [],
    application_id: applicationId,
  };
}

export async function applyActivity(client, activity, persist = false) {
  const applicationId = activity.application_id || "1522275745450168462";
  const custom = {
    rpc: {
      enabled: true,
      application_id: applicationId,
      default: rpcConfigFromActivity(activity, applicationId),
    },
  };

  if (persist && client.rpcManager) {
    const current = (await client.rpcManager.loadConfig?.().catch(() => null)) || client.rpcManager.getCurrentConfig?.() || {};
    current.rpc = { ...(current.rpc || {}), ...custom.rpc };
    await client.rpcManager.saveConfig(current);
    client.rpcManager.updateConfig(current);
  }

  if (client.rpcManager) {
    const ok = await client.rpcManager.updatePresence(client, custom).catch(() => false);
    if (ok) return true;
  }

  try {
    const rawType = TYPE_IDS[String(activity.type || "PLAYING").toUpperCase()] ?? 0;
    await client.user.setPresence({
      activities: [{
        type: rawType,
        name: activity.name || "RPC",
        details: activity.details || "",
        state: activity.state || "",
        url: activity.url || undefined,
        timestamps: activity.timestamps || undefined,
        assets: activity.assets || undefined,
        party: activity.party || undefined,
        buttons: activity.buttons || undefined,
        application_id: applicationId,
        sync_id: activity.sync_id || undefined,
        session_id: activity.session_id || undefined,
      }],
      status: client.config?.selfbot?.status || "dnd",
    });
    return true;
  } catch (e) {
    try {
      await client.user.setActivity(activity.name || "RPC", { type: activity.type || "PLAYING", url: activity.url });
      return true;
    } catch (e2) {
      return false;
    }
  }
}

export async function clearActivity(client) {
  try {
    await client.user.setActivity(null);
    return true;
  } catch (e) {
    return false;
  }
}

function storePath(kind) {
  const name = kind === "spotify" ? "robspotify.json" : "robrpc.json";
  return path.join(DATA_DIR, name);
}

export function readStore(kind) {
  const file = storePath(kind);
  try {
    const data = JSON.parse(fs.readFileSync(file, "utf8") || "{}");
    return Array.isArray(data.saved) ? data.saved : [];
  } catch (e) {
    return [];
  }
}

export function writeStore(kind, saved) {
  const file = storePath(kind);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ saved: saved.slice(0, 50) }, null, 2));
  return true;
}

export function saveActivity(kind, id, activity) {
  const saved = readStore(kind);
  const entry = { index: saved.length + 1, id, date: new Date().toISOString(), activity };
  saved.push(entry);
  writeStore(kind, saved);
  return entry;
}

export function formatActivity(activity) {
  if (!activity) return "> Aucune activité.";
  const lines = [
    `> **${activity.name || "Activité"}**`,
    `> Type: ${activity.type || "PLAYING"}`,
    `> Details: ${short(activity.details || "—", 120)}`,
    `> State: ${short(activity.state || "—", 120)}`,
  ];
  if (activity.application_id) lines.push(`> App: ${activity.application_id}`);
  if (activity.sync_id) lines.push(`> Sync: ${short(activity.sync_id, 80)}`);
  return lines.join("\n");
}

export function formatSaved(kind) {
  const saved = readStore(kind);
  if (!saved.length) return "> Aucune RPC sauvegardée.";
  return "> " + saved.slice(0, 30).map(entry => `#${entry.index} ${entry.activity?.name || "?"} — ${entry.id}`).join("\n");
}
