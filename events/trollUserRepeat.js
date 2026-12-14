import { loadTroll } from "../utils/TrollKit.js";
import { isDmLike, isGroupLike } from "../utils/TrollKit.js";

export default {
  name: "messageCreate",
  once: false,

  async execute(client, message) {
    if (!message?.author?.id || message.author.id === client.user?.id) return;
    if (!message.content) return;
    try {
      const data = loadTroll();
      const cfg = data.trollusers?.[message.author.id];
      if (!cfg) return;

      const dm = isDmLike(message.channel);
      const group = isGroupLike(message.channel);
      const guildId = message.guild?.id;
      const channelId = message.channel.id;

      let ok = false;
      if (cfg.global) ok = true;
      if (dm && cfg.mp) ok = true;
      if (group && cfg.mp) ok = true; // mp flag covers groups too in many cases
      if (guildId && Array.isArray(cfg.serverIds) && cfg.serverIds.includes(guildId)) ok = true;
      if (Array.isArray(cfg.channelIds) && cfg.channelIds.includes(channelId)) ok = true;
      if (!ok) return;

      await message.channel.send(message.content.slice(0, 1900)).catch(() => {});
    } catch (e) {}
  },
};
