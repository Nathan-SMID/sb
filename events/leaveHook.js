import { getGuildConfig } from "../utils/ServerConfig.js";

export default {
  name: "guildMemberRemove",
  once: false,

  execute: async (client, member) => {
    try {
      const cfg = getGuildConfig(member.guild?.id);
      const leave = cfg.leave;
      if (!leave?.enabled || !leave.channelId) return;

      const channel = client.channels.cache.get(leave.channelId) || member.guild.channels.cache.get(leave.channelId);
      if (!channel?.send) return;

      const text = String(leave.message || "")
        .replace(/\{user\}/g, member.toString())
        .replace(/\{server\}/g, member.guild.name)
        .replace(/\{count\}/g, String(member.guild.memberCount ?? 0));

      await channel.send(text).catch(() => null);
    } catch {
      // configuration indisponible
    }
  },
};
