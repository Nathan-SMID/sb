import { birthdaysToday, getBirthdayChannel } from "../utils/TrackerKit.js";

const CHECK_MS = 6 * 60 * 60 * 1000;
let lastDay = null;

async function announce(client) {
  for (const [gid] of client.guilds.cache) {
    try {
      const items = birthdaysToday(gid);
      if (!items.length) continue;
      const channelId = getBirthdayChannel(gid);
      if (!channelId) continue;
      const channel = client.channels.cache.get(channelId) || await client.channels.fetch(channelId).catch(() => null);
      if (!channel?.send) continue;
      const line = items.map((b) => `<@${b.userId}>`).join(" ");
      await channel.send(`> 🎂 **Anniversaire du jour** — ${line} !`);
    } catch {
      // annonce ignorée
    }
  }
}

export default {
  name: "ready",
  once: true,

  execute: async (client) => {
    const today = new Date().toISOString().slice(0, 10);
    if (lastDay !== today) {
      lastDay = today;
      announce(client).catch(() => null);
    }
    const timer = setInterval(() => {
      const day = new Date().toISOString().slice(0, 10);
      if (day === lastDay) return;
      lastDay = day;
      announce(client).catch(() => null);
    }, CHECK_MS);
    timer.unref?.();
  },
};
