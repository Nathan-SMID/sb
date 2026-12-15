import { getGuildConfig } from "../utils/ServerConfig.js";
import { getAutoConfig, matchContent } from "../utils/AutoModKit.js";

export default {
  name: "messageCreate",
  once: false,

  execute: async (client, message) => {
    try {
      if (!message?.guild || message.author?.bot) return;
      if (message.author.id === client.user?.id) return;

      const guildCfg = getGuildConfig(message.guild.id);
      if (!guildCfg.realtimeFilter?.enabled) return;

      const rules = getAutoConfig(message.guild.id);
      const reason = matchContent(message.content, rules);
      if (!reason) return;

      await message.delete().catch(() => null);
      await message.author
        .send(`> 🛡️ Message retiré sur **${message.guild.name}** : ${reason}.`)
        .catch(() => null);
    } catch {
      // filtre ignoré
    }
  },
};
