import { getGuildConfig } from "../utils/ServerConfig.js";

export default {
  name: "messageReactionRemove",
  once: false,

  execute: async (client, reaction, user) => {
    try {
      if (user?.bot) return;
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

      await member.roles.remove(role).catch(() => null);
    } catch {
      // retrait ignoré
    }
  },
};
