import fs from "fs";
import path from "path";
import RpcManager from "./RpcManager.js";
import { applyActivity, clearActivity } from "./RobKit.js";

const DATA_DIR = path.join(process.cwd(), "data");
const DEFAULT_APP = "1522275745450168462";
const timers = new Map();

const LEVELS = {
  normal: { details: "Summoning Silence", state: "github.com/faiz4sure" },
  whitelist: { details: "Accès whitelist", state: "Session privée" },
  danger: { details: "Mode danger", state: "Ne pas déranger" },
  owner: { details: "Owner", state: "Contrôle total" },
  helper: { details: "Helper", state: "Disponible" },
  createur: { details: "Créateur", state: "Azur SB" },
};

function dataFile(name) {
  return path.join(DATA_DIR, name);
}

function load(name, fallback) {
  try {
    const parsed = JSON.parse(fs.readFileSync(dataFile(name), "utf8") || "{}");
    return { ...fallback, ...parsed };
  } catch (e) {
    return { ...fallback };
  }
}

function save(name, data) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(dataFile(name), JSON.stringify(data, null, 2));
  return true;
}

function key(value) {
  return String(value || "").toLowerCase();
}

function find(list, name) {
  return list.find(entry => key(entry.name) === key(name));
}

export function loadRpcs() {
  const data = load("rpc-presets.json", { presets: [], active: null });
  return { presets: Array.isArray(data.presets) ? data.presets : [], active: data.active || null };
}

export function saveRpcs(data) {
  return save("rpc-presets.json", data);
}

export function loadSpotify() {
  const data = load("spotify-presets.json", { presets: [], active: null });
  return { presets: Array.isArray(data.presets) ? data.presets : [], active: data.active || null };
}

export function saveSpotify(data) {
  return save("spotify-presets.json", data);
}

export function loadMulti() {
  const data = load("multirpc.json", { presets: [], active: null });
  return { presets: Array.isArray(data.presets) ? data.presets : [], active: data.active || null };
}

export function saveMulti(data) {
  return save("multirpc.json", data);
}

export function loadRotate() {
  const data = load("rotaterpc.json", { presets: [], active: null });
  return { presets: Array.isArray(data.presets) ? data.presets : [], active: data.active || null };
}

export function saveRotate(data) {
  return save("rotaterpc.json", data);
}

export function loadHybrid() {
  return load("hybrid.json", { preset: null, active: false });
}

export function saveHybrid(data) {
  return save("hybrid.json", data);
}

export function normalizeRpcConfig(input = {}) {
  return {
    type: String(input.type || "PLAYING").toUpperCase(),
    name: input.name || "RPC",
    details: input.details || "",
    state: input.state || "",
    url: input.url || "",
    application_id: input.application_id || DEFAULT_APP,
    party: input.party || {},
    timestamps: input.timestamps || {},
    assets: input.assets || {},
    buttons: Array.isArray(input.buttons) ? input.buttons.slice(0, 2) : [],
    platform: input.platform || "",
    level: input.level || "normal",
  };
}

export function activityFromConfig(config) {
  const clean = normalizeRpcConfig(config);
  return {
    type: clean.type,
    name: clean.name,
    details: clean.details,
    state: clean.state,
    url: clean.url,
    application_id: clean.application_id,
    party: clean.party,
    timestamps: clean.timestamps,
    assets: clean.assets,
    buttons: clean.buttons,
  };
}

export function defaultRpc(level = "normal", platform = "") {
  const keyLevel = LEVELS[key(level)] ? key(level) : "normal";
  const preset = LEVELS[keyLevel];
  const suffix = platform ? ` • ${platform}` : "";
  return normalizeRpcConfig({
    name: "Azur SB",
    type: "PLAYING",
    details: preset.details + suffix,
    state: preset.state,
    level: keyLevel,
    platform,
    assets: {
      large_image: "AZUR SB",
      large_text: "Azur SB",
      small_image: "thunder",
      small_text: platform ? `Sur ${platform}` : "github.com/faiz4sure",
    },
    buttons: [
      { label: "GitHub", url: "https://github.com/faiz4sure/azur-sb" },
      { label: "Support", url: "https://discord.gg/K93ttZYEH" },
    ],
  });
}

export function defaultSpotify() {
  return {
    name: "default",
    title: "Spotify",
    artist: "AZUR SB",
    album: "",
    image_url: "",
    activity: {
      type: "LISTENING",
      name: "Spotify",
      details: "Écoute en cours",
      state: "Azur SB",
      application_id: DEFAULT_APP,
      assets: { large_image: "spotify", large_text: "Spotify" },
    },
  };
}

export function durationMs(value) {
  const match = /^(\d+)([smhd])$/i.exec(String(value || ""));
  if (!match) return parseInt(value, 10) || 0;
  const unit = { s: 1000, m: 60000, h: 3600000, d: 86400000 }[match[2].toLowerCase()];
  return parseInt(match[1], 10) * unit;
}

export function parseTimer(value) {
  const raw = String(value || "").toLowerCase();
  if (!raw || ["off", "none", "clear"].includes(raw)) return {};
  if (raw === "now") return { start: Date.now(), end: null };
  const delta = durationMs(raw.replace("+", ""));
  if (!delta) return {};
  return { start: Date.now(), end: Date.now() + delta };
}

export function parseParty(value) {
  const match = /^(\d+)\/(\d+)(?::(.+))?$/.exec(String(value || ""));
  if (!match) return {};
  return { current: parseInt(match[1], 10), max: parseInt(match[2], 10), id: match[3] || "" };
}

export function parseCreateRpcArgs(args) {
  if (!args[0] || !args[1] || !args[2]) return null;
  const extra = { timer: null, party: null };
  const positional = [];
  for (const token of args.slice(3)) {
    if (/^timer:/i.test(token)) extra.timer = token.slice(6);
    else if (/^party:/i.test(token)) extra.party = token.slice(6);
    else positional.push(token);
  }

  const config = normalizeRpcConfig({
    name: args[1],
    type: args[2],
    details: positional[0] || "",
    state: positional[1] || "",
    platform: positional[2] || "",
    assets: {
      large_image: positional[3] || "",
      small_image: positional[4] || "",
      large_text: positional[5] || "",
      small_text: positional[6] || "",
    },
    buttons: positional[7] && positional[8]
      ? [{ label: positional[7], url: positional[8] }]
      : [],
    timestamps: parseTimer(extra.timer),
    party: parseParty(extra.party),
  });

  if (positional[9] && positional[10]) {
    config.buttons.push({ label: positional[9], url: positional[10] });
  }
  config.buttons = config.buttons.slice(0, 2);
  return { name: args[0], config };
}

export function parseCreateSpotifyArgs(args) {
  const parts = [...args];
  const freezeIndex = parts.findIndex(token => key(token) === "freeze");
  let freeze = null;
  if (freezeIndex >= 0) {
    freeze = { time: parts[freezeIndex + 1] || "0s", duration: parts[freezeIndex + 2] || null };
    parts.splice(freezeIndex, freeze.duration ? 3 : 2);
  }

  const [name, title, artist, album, ...rest] = parts;
  if (!name || !title || !artist) return null;
  const imageUrl = rest.find(token => /^https?:\/\//i.test(token)) || rest[rest.length - 1] || "";
  const timestamps = freeze
    ? { start: Date.now() + durationMs(freeze.time), end: freeze.duration ? Date.now() + durationMs(freeze.time) + durationMs(freeze.duration) : null }
    : {};

  return {
    name,
    title,
    artist,
    album: album || "",
    image_url: imageUrl,
    freeze,
    activity: {
      type: "LISTENING",
      name: "Spotify",
      details: title,
      state: album ? `${artist} — ${album}` : artist,
      application_id: DEFAULT_APP,
      timestamps,
      assets: {
        large_image: imageUrl,
        large_text: album || title,
        small_image: "spotify",
        small_text: "Spotify",
      },
    },
  };
}

export async function applyRpcConfig(client, config, persist = true) {
  const clean = normalizeRpcConfig(config);
  const current = (await RpcManager.loadConfig?.().catch(() => null)) || RpcManager.getCurrentConfig?.() || {};
  current.rpc = {
    ...(current.rpc || {}),
    enabled: true,
    application_id: clean.application_id,
    default: clean,
  };
  await RpcManager.saveConfig(current);
  RpcManager.updateConfig(current);
  await applyActivity(client, activityFromConfig(clean), false);
  return true;
}

export async function applySpotifyConfig(client, preset, persist = true) {
  const data = loadSpotify();
  data.active = preset.name;
  saveSpotify(data);
  await applyActivity(client, preset.activity, false);
  return true;
}

export async function applyPreset(client, kind, name, persist = true) {
  if (kind === "spotify") {
    const data = loadSpotify();
    const preset = find(data.presets, name);
    if (!preset) return false;
    return applySpotifyConfig(client, preset, persist);
  }
  const data = loadRpcs();
  const preset = find(data.presets, name);
  if (!preset) return false;
  data.active = preset.name;
  saveRpcs(data);
  return applyRpcConfig(client, preset.config, persist);
}

export function findRpc(name) {
  return find(loadRpcs().presets, name);
}

export function findSpotify(name) {
  return find(loadSpotify().presets, name);
}

export function formatRpcs() {
  const data = loadRpcs();
  if (!data.presets.length) return "> Aucun RPC personnalisé.";
  return "> " + data.presets.map(p => `${p.name === data.active ? "▶" : "•"} ${p.name} — ${p.config?.name || "?"} (${p.config?.type || "PLAYING"})`).join("\n");
}

export function formatSpotify() {
  const data = loadSpotify();
  if (!data.presets.length) return "> Aucun RPC Spotify.";
  return "> " + data.presets.map(p => `${p.name === data.active ? "▶" : "•"} ${p.name} — ${p.title} — ${p.artist}`).join("\n");
}

function rotationData(kind) {
  return kind === "multi" ? { load: loadMulti, save: saveMulti, file: "multirpc.json" } : { load: loadRotate, save: saveRotate, file: "rotaterpc.json" };
}

function timerKey(kind, name) {
  return `${kind}:${key(name)}`;
}

export async function tickRotation(client, kind, name) {
  const store = rotationData(kind);
  const data = store.load();
  const entry = find(data.presets, name);
  if (!entry?.names?.length) return false;
  entry.cursor = entry.cursor || 0;
  const presetName = entry.names[entry.cursor % entry.names.length];
  entry.cursor += 1;
  store.save(data);
  return applyPreset(client, "rpc", presetName, false);
}

export function startRotation(client, kind, name) {
  const store = rotationData(kind);
  const data = store.load();
  const entry = find(data.presets, name);
  if (!entry?.names?.length) return false;
  const id = timerKey(kind, name);
  stopRotation(kind, name);
  const interval = Math.max(Number(entry.interval) || 30, 30) * 1000;
  tickRotation(client, kind, name).catch(() => {});
  const timer = setInterval(() => tickRotation(client, kind, name).catch(() => {}), interval);
  timers.set(id, timer);
  return true;
}

export function stopRotation(kind, name) {
  const id = timerKey(kind, name);
  const timer = timers.get(id);
  if (timer) clearInterval(timer);
  timers.delete(id);
  return true;
}

export function stopAllRotations() {
  for (const timer of timers.values()) clearInterval(timer);
  timers.clear();
  return true;
}

export function startAllRotations(client) {
  for (const kind of ["multi", "rotate"]) {
    const store = rotationData(kind);
    const data = store.load();
    if (data.active) startRotation(client, kind, data.active);
  }
  return true;
}

export function formatRotations() {
  const lines = [];
  for (const [kind, store] of [["multi", loadMulti], ["rotate", loadRotate]]) {
    const data = store();
    for (const entry of data.presets) {
      lines.push(`${data.active === entry.name ? "▶" : "•"} [${kind}] ${entry.name} — ${entry.names.join(", ")} (${entry.interval || 30}s)`);
    }
  }
  return lines.length ? "> " + lines.join("\n") : "> Aucune rotation RPC.";
}

export function addRotation(kind, name, names, interval) {
  const store = rotationData(kind);
  const data = store.load();
  const existing = find(data.presets, name);
  const entry = { name, names: names.slice(0, 10), interval: Math.max(Number(interval) || 30, 30), cursor: 0 };
  if (existing) Object.assign(existing, entry);
  else data.presets.push(entry);
  store.save(data);
  return entry;
}

export function removeRotation(kind, name) {
  const store = rotationData(kind);
  const data = store.load();
  const before = data.presets.length;
  data.presets = data.presets.filter(entry => key(entry.name) !== key(name));
  if (key(data.active) === key(name)) data.active = null;
  store.save(data);
  stopRotation(kind, name);
  return before !== data.presets.length;
}

export function activateRotation(kind, name, client) {
  const store = rotationData(kind);
  const data = store.load();
  if (!find(data.presets, name)) return false;
  stopAllRotations();
  data.active = name;
  store.save(data);
  startRotation(client, kind, name);
  return true;
}

export function buildHybridActivity(base, extra) {
  const clean = normalizeRpcConfig(base);
  const extraName = extra?.name || "RPC";
  const extraDetails = extra?.details || "";
  const extraState = extra?.state || "";
  const state = [clean.state, extraDetails, extraState].filter(Boolean).join(" • ");
  return activityFromConfig({
    ...clean,
    details: `${clean.details} • ${extraName}`.trim(),
    state: state || clean.state,
  });
}

export async function applyHybrid(client, presetName) {
  const hybrid = loadHybrid();
  hybrid.preset = presetName;
  hybrid.active = true;
  saveHybrid(hybrid);

  const extra = findRpc(presetName)?.config || findSpotify(presetName)?.activity;
  if (!extra) return false;
  const activity = buildHybridActivity(defaultRpc(), extra);
  await applyActivity(client, activity, true);
  return true;
}

export async function disableHybrid(client) {
  saveHybrid({ preset: null, active: false });
  await applyRpcConfig(client, defaultRpc(), true);
  return true;
}

export async function disableEverything(client) {
  stopAllRotations();
  saveHybrid({ preset: null, active: false });
  const rpcs = loadRpcs();
  const spotify = loadSpotify();
  const multi = loadMulti();
  const rotate = loadRotate();
  rpcs.active = null;
  spotify.active = null;
  multi.active = null;
  rotate.active = null;
  saveRpcs(rpcs);
  saveSpotify(spotify);
  saveMulti(multi);
  saveRotate(rotate);

  const current = (await RpcManager.loadConfig?.().catch(() => null)) || RpcManager.getCurrentConfig?.() || {};
  current.rpc = { ...(current.rpc || {}), enabled: false };
  await RpcManager.saveConfig(current);
  RpcManager.updateConfig(current);
  await clearActivity(client);
  return true;
}
