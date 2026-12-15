import { getGuildConfig, saveServers } from "../utils/ServerConfig.js";

export default {
  name: "messageReactionAdd",
  once: false,

  execute: async (client, reaction, user) => {
    try {
      if (user?.bot || user?.id === client.user?.id) return;
      const msg = reaction.message;
      if (!msg?.guild) return;

      const cfg = getGuildConfig(msg.guild.id);
      const sb = cfg.starboard;
      if (!sb?.enabled || !sb.channelId || !sb.emoji) return;
      if (reaction.emoji?.name !== sb.emoji) return;
      if ((reaction.count ?? 1) < (sb.threshold || 3)) return;
      if (!Array.isArray(sb.board)) sb.board = [];
      if (sb.board.includes(msg.id)) return;

      const target = client.channels.cache.get(sb.channelId) || msg.guild.channels.cache.get(sb.channelId);
      if (!target?.send) return;

      const link = `https://discord.com/channels/${msg.guild.id}/${msg.channel.id}/${msg.id}`;
      await target.send(
        `> ⭐ **Starboard** — ${msg.author?.tag || "?"} dans <#${msg.channel.id}>\n` +
          `> ${String(msg.content || "[média]").replace(/\s+/g, " ").slice(0, 800)}\n> ${link}`
      ).catch(() => null);

      sb.board.push(msg.id);
      sb.board = sb.board.slice(-200);
      saveServers();
    } catch {
      // réaction ignorée
    }
  },
};
