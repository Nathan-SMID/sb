import fs from "fs";
import path from "path";
import axios from "axios";
import { mask } from "./SelfKit.js";

const DIR = path.join(process.cwd(), "data");
const VERSION = "v9";
const MAX_IMAGE = 2_000_000;

function headers(token) {
  const props = {
    os: "windows",
    browser: "Chrome",
    device: "",
    browser_version: "131.0.0.0",
    os_version: "10",
  };
  return {
    Authorization: token,
    "Content-Type": "application/json",
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36",
    "X-Super-Properties": Buffer.from(JSON.stringify(props)).toString("base64"),
  };
}

export async function tokenApi(token, method, route, body) {
  if (!token) throw new Error("Token manquant");
  return axios({
    method,
    url: `https://discord.com/api/${VERSION}${route}`,
    headers: headers(token),
    data: body,
    timeout: 15000,
    validateStatus: () => true,
    maxContentLength: MAX_IMAGE,
    maxBodyLength: MAX_IMAGE,
  });
}

export function isOk(response) {
  return response?.status >= 200 && response?.status < 300;
}

export function maskToken(token) {
  return mask(token, 8);
}

export function readLines(file) {
  try {
    return fs.readFileSync(path.join(DIR, file), "utf8")
      .split(/\r?\n/)
      .map(line => line.trim())
      .filter(Boolean);
  } catch (e) {
    return [];
  }
}

export function parseColor(value) {
  const raw = String(value || "").trim();
  if (/^#?[0-9a-f]{6}$/i.test(raw)) return parseInt(raw.replace("#", ""), 16);
  if (/^#?[0-9a-f]{3}$/i.test(raw)) {
    const hex = raw.replace("#", "");
    return parseInt(hex.split("").map(char => char + char).join(""), 16);
  }
  const numeric = Number(raw);
  if (!Number.isFinite(numeric)) throw new Error("Couleur invalide");
  return Math.min(Math.max(Math.round(numeric), 0), 0xFFFFFF);
}

export async function toDataUri(value) {
  const raw = String(value || "").trim();
  if (!raw) throw new Error("Valeur vide");
  if (raw.startsWith("data:")) return raw.slice(0, MAX_IMAGE);
  if (!/^https?:\/\//i.test(raw)) throw new Error("URL ou data URI requise");
  const response = await axios.get(raw, {
    responseType: "arraybuffer",
    timeout: 15000,
    maxContentLength: MAX_IMAGE,
    maxBodyLength: MAX_IMAGE,
  });
  const buffer = Buffer.from(response.data);
  if (buffer.length > MAX_IMAGE) throw new Error("Image trop volumineuse");
  const type = response.headers["content-type"] || "image/png";
  return `data:${type};base64,${buffer.toString("base64")}`;
}

export async function fetchTokenUser(token) {
  const response = await tokenApi(token, "GET", "/users/@me");
  if (!isOk(response)) throw new Error(`HTTP ${response.status}`);
  return response.data;
}

export async function applyProfileField(token, field, value) {
  const key = String(field || "").toLowerCase();
  switch (key) {
    case "username":
      return tokenApi(token, "PATCH", "/users/@me", { username: String(value).slice(0, 32) });
    case "avatar":
      return tokenApi(token, "PATCH", "/users/@me", { avatar: await toDataUri(value) });
    case "bio":
      return tokenApi(token, "PATCH", "/users/@me", { bio: String(value).slice(0, 190) });
    case "banner":
      return tokenApi(token, "PATCH", "/users/@me", { banner: await toDataUri(value) });
    case "accent":
      return tokenApi(token, "PATCH", "/users/@me", { accent_color: parseColor(value) });
    case "hypesquad": {
      const houses = { bravery: 1, brilliant: 2, brilliance: 2, balance: 3 };
      const house = houses[String(value).toLowerCase()] || Number(value);
      if (![1, 2, 3].includes(house)) throw new Error("Maison invalide");
      return tokenApi(token, "POST", "/hypesquad/online", { house });
    }
    default:
      throw new Error("Champ inconnu");
  }
}

export async function setLocale(token, locale) {
  return tokenApi(token, "PATCH", "/users/@me/settings", { locale: String(locale).slice(0, 20) });
}

export async function sendChannelMessage(token, channelId, content) {
  return tokenApi(token, "POST", `/channels/${channelId}/messages`, {
    content: String(content || "").slice(0, 2000),
    tts: false,
  });
}

export async function fetchGuilds(token) {
  const response = await tokenApi(token, "GET", "/users/@me/guilds");
  return isOk(response) && Array.isArray(response.data) ? response.data : [];
}

export async function leaveGuild(token, guildId) {
  return tokenApi(token, "DELETE", `/users/@me/guilds/${guildId}`);
}

export async function fetchRelationships(token) {
  const response = await tokenApi(token, "GET", "/users/@me/relationships");
  if (!isOk(response)) return [];
  if (Array.isArray(response.data)) return response.data;
  return Array.isArray(response.data?.relationships) ? response.data.relationships : [];
}

export async function deleteRelationship(token, userId) {
  return tokenApi(token, "DELETE", `/users/@me/relationships/${userId}`);
}

export async function toggleSettings(token, dark) {
  return tokenApi(token, "PATCH", "/users/@me/settings", {
    theme: dark ? "dark" : "light",
    message_notifications: dark ? 0 : 1,
  });
}
