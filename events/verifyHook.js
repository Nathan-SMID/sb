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
      const verify = cfg.verify;
      if (!verify?.enabled || !verify.messageId || msg.id !== verify.messageId) return;
      if (reaction.emoji?.name !== verify.emoji) return;

      const member = msg.guild.members.cache.get(user.id) || await msg.guild.members.fetch(user.id).catch(() => null);
      if (!member) return;

      if (verify.roleId) {
        const role = msg.guild.roles.cache.get(verify.roleId);
        if (role) await member.roles.add(role).catch(() => null);
      }

      await user.send(`> ✅ Vérification effectuée sur **${msg.guild.name}**.`).catch(() => null);
    } catch {
      // vérification ignorée
    }
  },
};
