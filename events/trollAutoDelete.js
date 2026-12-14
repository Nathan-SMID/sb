import { loadTroll } from "../utils/TrollKit.js";

export default {
  name: "messageCreate",
  once: false,

  async execute(client, message) {
    if (!message?.author?.id || message.author.id === client.user?.id) return;
    try {
      const data = loadTroll();
      const entry = data.autodelete?.[message.author.id];
      if (!entry) return;
      if (entry.until && entry.until < Date.now()) return;
      const delayMs = Math.max((entry.seconds || 0) * 1000, 0);
      setTimeout(async () => {
        try {
          if (message.deletable) await message.delete().catch(() => {});
        } catch (e) {}
      }, delayMs);
    } catch (e) {}
  },
};
