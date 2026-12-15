import { getGuildConfig, saveServers } from "../../utils/ServerConfig.js";

export default {
  name: "welcomeconfig",
  description: "Configure finement le message de bienvenue du serveur",
  aliases: ["welcomeset", "welcomeedit"],
  usage: "welcomeconfig [on | off | message <texte> | delay <s> | test]",
  category: "server",
  type: "both",
  permissions: ["SendMessages", "ManageGuild"],
  cooldown: 4,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ⚠️ Serveur uniquement.");

    const cfg = getGuildConfig(message.guild.id);
    const sub = (args[0] || "").toLowerCase();
    const welcome = cfg.welcome || { enabled: false, channelId: null, message: "Bienvenue {user} sur {server} !", delay: 0 };

    if (!sub || sub === "show") {
      return message.channel.send(
        `> 👋 **Bienvenue** — ${welcome.enabled ? "active" : "inactive"}\n` +
          `> Salon : ${welcome.channelId ? `<#${welcome.channelId}>` : "non défini"}\n` +
          `> Message : ${welcome.message}\n` +
          `> Délai : ${welcome.delay || 0}s\n` +
          `> Variables : \`{user}\`, \`{server}\`, \`{count}\``
      );
    }

    if (sub === "on" || sub === "off") {
      welcome.enabled = sub === "on";
      if (welcome.enabled && !welcome.channelId) welcome.channelId = message.channel.id;
      cfg.welcome = welcome;
      saveServers();
      return message.channel.send(`> 👋 Bienvenue ${welcome.enabled ? "activée" : "désactivée"}.`);
    }

    if (sub === "message") {
      const text = args.slice(1).join(" ").trim();
      if (!text) return message.channel.send(`> ℹ️ \`${client.prefix}welcomeconfig message <texte>\``);
      welcome.message = text.slice(0, 500);
      cfg.welcome = welcome;
      saveServers();
      return message.channel.send("> ✏️ Message de bienvenue mis à jour.");
    }

    if (sub === "delay") {
      welcome.delay = Math.min(Math.max(parseInt(args[1], 10) || 0, 0), 300);
      cfg.welcome = welcome;
      saveServers();
      return message.channel.send(`> ⏱️ Délai réglé à ${welcome.delay}s.`);
    }

    if (sub === "test") {
      const channel = client.channels.cache.get(welcome.channelId) || message.channel;
      const text = (welcome.message || "")
        .replace(/\{user\}/g, message.author.toString())
        .replace(/\{server\}/g, message.guild.name)
        .replace(/\{count\}/g, String(message.guild.memberCount ?? 0));
      try {
        await channel.send(text);
        return message.channel.send("> 🧪 Message de bienvenue testé.");
      } catch (err) {
        return message.channel.send(`> ❌ Envoi impossible (${err.message}).`);
      }
    }

    return message.channel.send(`> ⚠️ Sous-commande inconnue : \`${sub}\`.`);
  },
};
