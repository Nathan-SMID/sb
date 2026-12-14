import { loadChat, saveChat } from "./ChatSettings.js";
import { log } from "./functions.js";

const timers = new Map(); // entry id -> interval

export function startAutoSend(client) {
  const data = loadChat();
  for (const entry of data.autosend || []) {
    if (entry.active && !timers.has(entry.id)) run(client, entry);
  }
}

export function stopAutoSend(id) {
  const int = timers.get(id);
  if (int) { clearInterval(int); timers.delete(id); }
}

function run(client, entry) {
  const int = setInterval(async () => {
    try {
      const ch = await client.channels.fetch(entry.channelId);
      if (!ch?.send) return;
      const msg = await ch.send(entry.message);
      if (entry.deleteAfter) setTimeout(() => msg.delete().catch(() => {}), entry.deleteAfter * 1000);
    } catch (e) { log("autosend: " + e.message, "warn"); }
  }, Math.max(Number(entry.delay) || 60, 5) * 1000);
  timers.set(entry.id, int);
}

export function refreshAutoSend(client) {
  for (const id of [...timers.keys()]) stopAutoSend(id);
  startAutoSend(client);
}

export { saveChat, loadChat };
