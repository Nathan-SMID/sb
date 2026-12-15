import { getGuildConfig } from "../utils/ServerConfig.js";

export default {
  name: "messageCreate",
  once: false,

  execute: async (client, message) => {
    try {
      if (!message?.guild || message.author?.bot) return;
      const cfg = getGuildConfig(message.guild.id);
      const captcha = cfg.captcha;
      if (!captcha?.enabled || captcha.channelId !== message.channel.id) return;

      const answer = String(captcha.answer || "").trim().toLocaleLowerCase("fr-FR");
      const given = String(message.content || "").trim().toLocaleLowerCase("fr-FR");

      if (given !== answer) {
        await message.delete().catch(() => null);
        await message.author.send(`> ❌ Réponse incorrecte. Question : ${captcha.question}`).catch(() => null);
        return;
      }

      const member = message.member || await message.guild.members.fetch(message.author.id).catch(() => null);
      if (member && captcha.roleId) {
        const role = message.guild.roles.cache.get(captcha.roleId);
        if (role) await member.roles.add(role).catch(() => null);
      }
      await message.delete().catch(() => null);
      await message.author.send(`> ✅ Vérifié sur **${message.guild.name}**.`).catch(() => null);
    } catch {
      // captcha ignoré
    }
  },
};
