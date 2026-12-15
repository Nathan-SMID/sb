import axios from "axios";
import { loadConfig } from "./functions.js";
import { loadStore, saveStore, ensureTimer, stopTimer } from "./SelfKit.js";

const API = "https://discord.com/api/v9";
const STORE = "quests.json";
const TICK_MS = 10000;
const STEP_S = 10;

const SUPER_PROPERTIES = Buffer.from(
  JSON.stringify({
    os: "Windows",
    browser: "Chrome",
    device: "",
    system_locale: "fr-FR",
    browser_user_agent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
    browser_version: "126.0.0.0",
    os_version: "10",
    release_channel: "stable",
    client_build_number: 300000,
  })
).toString("base64");

let transport = (options) => axios(options);

export function setQuestTransport(fn) {
  transport = fn || ((options) => axios(options));
}

function tokenOf(client) {
  return client?.token || loadConfig()?.selfbot?.token || null;
}

async function api(client, method, endpoint, body) {
  const token = tokenOf(client);
  if (!token || token === "YOUR_TOKEN_HERE") {
    throw new Error("Aucun token exploitable dans la configuration");
  }

  const res = await transport({
    method,
    url: `${API}${endpoint}`,
    data: body,
    timeout: 15000,
    validateStatus: (s) => s >= 200 && s < 500,
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
      "X-Super-Properties": SUPER_PROPERTIES,
      "X-Discord-Locale": "fr-FR",
      "Accept-Language": "fr-FR,fr;q=0.9",
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
    },
  });

  if (res.status === 429) {
    const wait = Math.ceil((res.data?.retry_after ?? 5) * 1000);
    throw new Error(`Limite de requêtes, réessaie dans ${wait}ms`);
  }
  if (res.status === 401) throw new Error("Token refusé (401)");
  if (res.status >= 400) {
    throw new Error(`HTTP ${res.status}${res.data?.message ? ` — ${res.data.message}` : ""}`);
  }
  return res.data;
}

export function scanNumbers(obj, pattern, out = [], depth = 0) {
  if (!obj || typeof obj !== "object" || depth > 8) return out;
  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === "number" && pattern.test(key)) out.push(value);
    else if (value && typeof value === "object") scanNumbers(value, pattern, out, depth + 1);
  }
  return out;
}

export function findTargetSeconds(raw) {
  const values = scanNumbers(raw, /second/i).filter((n) => n >= 1 && n <= 86400);
  if (!values.length) return null;
  return Math.max(...values);
}

function pickTaskConfig(raw) {
  const c = raw?.config || raw || {};
  const tc = c.task_config || {};
  return { outer: tc, inner: tc.task_config || tc.config || {}, type: tc.type || "WATCH_VIDEO" };
}

export function normalizeQuest(raw) {
  const c = raw?.config || raw || {};
  const { inner, type } = pickTaskConfig(raw);
  const status = raw?.user_status || {};

  const target =
    findTargetSeconds(inner) ||
    findTargetSeconds(c) ||
    null;
  const progress = Number(
    status?.progress?.video_progress_seconds ??
      status?.progress?.current_progress ??
      0
  );

  return {
    id: String(raw?.id || c.id || inner.id || "?"),
    name:
      c.application?.name ||
      c.messages?.game_title ||
      inner.application_name ||
      "Quête Discord",
    type,
    startsAt: c.starts_at || raw?.starts_at || null,
    expiresAt: c.expires_at || raw?.expires_at || null,
    targetSeconds: target,
    progressSeconds: Number.isFinite(progress) ? progress : 0,
    enrolled: Boolean(status.enrolled_at),
    completed: Boolean(status.completed_at),
    claimed: Boolean(status.claimed_at),
    raw,
  };
}

export function questLabel(type) {
  return (
    {
      WATCH_VIDEO: "vidéo",
      PLAY_ACTIVITY: "activité",
      ACHIEVEMENT_IN_ACTIVITY: "succès d'activité",
      STREAM_ON_DESKTOP: "stream",
    }[type] || String(type || "?").toLowerCase()
  );
}

export function fmtSeconds(seconds) {
  const s = Math.max(0, Math.round(Number(seconds) || 0));
  const m = Math.floor(s / 60);
  const rest = s % 60;
  if (!m) return `${rest}s`;
  return `${m}m${String(rest).padStart(2, "0")}s`;
}

export function manualHint(quest) {
  switch (quest.type) {
    case "PLAY_ACTIVITY":
      return `Rejoins un salon vocal puis lance l'activité **${quest.name}** et joue ${quest.targetSeconds ? fmtSeconds(quest.targetSeconds) : "le temps demandé"}.`;
    case "ACHIEVEMENT_IN_ACTIVITY":
      return `Lance l'activité **${quest.name}** et débloque un succès ${quest.targetSeconds ? `(≈ ${fmtSeconds(quest.targetSeconds)})` : ""}.`;
    case "STREAM_ON_DESKTOP":
      return `Partage ton écran en direct depuis Discord bureau pendant ${quest.targetSeconds ? fmtSeconds(quest.targetSeconds) : "la durée demandée"}.`;
    default:
      return null;
  }
}

export async function getQuests(client) {
  const data = await api(client, "GET", "/quests/@me");
  const list = Array.isArray(data?.quests) ? data.quests : [];
  return { raw: data, quests: list.map(normalizeQuest) };
}

export async function enrollQuest(client, questId) {
  const attempts = [
    { location: 11, is_birthday: false },
    { location: 11 },
    { location: 0 },
  ];
  let lastError = null;
  for (const body of attempts) {
    try {
      return await api(client, "POST", `/quests/${questId}/enroll`, body);
    } catch (err) {
      lastError = err;
      if (/HTTP 429|HTTP 401/.test(err.message)) break;
    }
  }
  throw lastError || new Error("inscription refusée");
}

export async function videoProgress(client, questId, timestamp) {
  return api(client, "POST", `/quests/${questId}/video-progress`, { timestamp });
}

export async function claimQuest(client, questId) {
  const attempts = [
    { method: "POST", path: `/quests/${questId}/claim-reward`, body: {} },
    { method: "POST", path: `/quests/${questId}/claim`, body: {} },
  ];
  let lastError = null;
  for (const attempt of attempts) {
    try {
      const data = await api(client, attempt.method, attempt.path, attempt.body);
      return { ok: true, path: attempt.path, data };
    } catch (err) {
      lastError = err;
    }
  }
  return { ok: false, error: lastError?.message || "inconnue" };
}

export function questStore() {
  return loadStore(STORE, { sessions: {}, scan: null, history: [] });
}

export function saveQuestStore(data) {
  return saveStore(STORE, data);
}

export function startVideoSession(client, quest, onUpdate) {
  const store = questStore();
  const key = `quest:${quest.id}`;
  const target = quest.targetSeconds || 120;

  const session = store.sessions[quest.id] || {
    startedAt: Date.now(),
    lastTimestamp: Math.max(0, Math.floor(quest.progressSeconds || 0)),
    target,
    progress: quest.progressSeconds || 0,
  };
  session.target = target;
  store.sessions[quest.id] = session;
  saveQuestStore(store);

  const started = ensureTimer(
    key,
    TICK_MS,
    async () => {
      const state = questStore();
      const live = state.sessions[quest.id];
      if (!live) return stopTimer(key);

      live.lastTimestamp = Math.min(target, (live.lastTimestamp || 0) + STEP_S);
      live.progress = live.lastTimestamp;
      state.sessions[quest.id] = live;
      state.sessions[quest.id].touchedAt = Date.now();
      saveQuestStore(state);

      try {
        await videoProgress(client, quest.id, live.lastTimestamp);
      } catch (err) {
        stopTimer(key);
        if (onUpdate) await onUpdate("error", { quest, error: err });
        return;
      }

      if (live.lastTimestamp >= target) {
        stopTimer(key);
        const claim = await claimQuest(client, quest.id).catch(() => ({ ok: false }));
        if (onUpdate) await onUpdate("done", { quest, claim });
      } else if (onUpdate) {
        await onUpdate("tick", { quest, progress: live.lastTimestamp, target });
      }
    },
    false
  );

  return started ? session : null;
}

export function stopVideoSession(questId) {
  stopTimer(`quest:${questId}`);
  const store = questStore();
  delete store.sessions[questId];
  saveQuestStore(store);
  return true;
}

export function activeSessions() {
  return questStore().sessions || {};
}

export { api, STORE, TICK_MS };
