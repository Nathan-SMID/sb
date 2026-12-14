import { getGuildConfig } from "../utils/ServerConfig.js";

export default {
  name: "guildMemberAdd",
  once: false,

  execute: async (client, member) => {
    try {
      if (!member.guild) return;
      const cfg = getGuildConfig(member.guild.id);

      // Autorole
      if (cfg.autorole) {
        const role = member.guild.roles.cache.get(cfg.autorole);
        if (role) await member.roles.add(role).catch(() => {});
      }

      // Message de bienvenue
      if (cfg.welcome?.enabled && cfg.welcome.channelId) {
        const channel = member.guild.channels.cache.get(cfg.welcome.channelId)
          || await client.channels.fetch(cfg.welcome.channelId).catch(() => null);
        if (channel && channel.send) {
          const text = String(cfg.welcome.message || "")
            .replace(/\{user\}/g, `<@${member.id}>`)
            .replace(/\{server\}/g, member.guild.name)
            .replace(/\{count\}/g, String(member.guild.memberCount ?? ""));
          await channel.send(text).catch(() => {});
        }
      }
    } catch (e) {
      // silencieux
    }
  },
};
