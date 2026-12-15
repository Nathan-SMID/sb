import { getGuildConfig } from "../utils/ServerConfig.js";

export default {
  name: "messageReactionAdd",
  once: false,

  execute: async (client, reaction, user) => {
    try {
      if (user?.bot || user?.id === client.user?.id) return;
      const msg = reaction.message;
      if (!msg?.guild) return;

      const cfg = getGuildConfig(msg.guild.id);
      const menu = cfg.rolemenus?.[msg.id];
      if (!menu) return;

      const roleId = menu.entries?.[reaction.emoji?.name];
      if (!roleId) return;

      const role = msg.guild.roles.cache.get(roleId);
      const member = msg.guild.members.cache.get(user.id) || await msg.guild.members.fetch(user.id).catch(() => null);
      if (!role || !member) return;

      await member.roles.add(role).catch(() => null);
    } catch {
      // attribution ignorée
    }
  },
};
