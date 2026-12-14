import { getGuildConfig, saveServers } from "../../utils/ServerConfig.js";

export default {
  name: "welcome",
  description: "Configure le message de bienvenue",
  aliases: ["bienvenue", "setwelcome"],
  usage: "welcome <#salon> <message|off>  ({user} {server} {count})",
  category: "server",
  type: "both",
  permissions: ["SendMessages", "ManageGuild"],
  cooldown: 3,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");
    const cfg = getGuildConfig(message.guild.id);
    const sub = (args[0] || "").toLowerCase();

    if (!args.length) {
      return message.channel.send(
        cfg.welcome?.enabled
          ? `> 👋 Bienvenue activé dans <#${cfg.welcome.channelId}>\n> Message : ${cfg.welcome.message}`
          : `> ℹ️ Bienvenue désactivé.\n> \`${client.prefix}welcome #salon Bienvenue {user} sur {server} !\``
      );
    }

    if (sub === "off" || sub === "disable") {
      cfg.welcome = null;
      saveServers();
      return message.channel.send("> 🗑️ Message de bienvenue désactivé.");
    }

    const channel = message.mentions?.channels?.first();
    if (!channel) return message.channel.send(`> ❌ Mentionne un salon : \`${client.prefix}welcome #salon <message>\``);

    const text = args.slice(1).join(" ").trim() || "Bienvenue {user} sur **{server}** !";
    cfg.welcome = { enabled: true, channelId: channel.id, message: text };
    saveServers();

    await message.channel.send(`> ✅ Bienvenue configurée dans <#${channel.id}>.`);
  },
};
