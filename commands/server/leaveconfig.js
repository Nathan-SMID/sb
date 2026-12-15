import { getGuildConfig, saveServers } from "../../utils/ServerConfig.js";

export default {
  name: "leaveconfig",
  description: "Configure le message de départ d'un membre",
  aliases: ["leaveset", "goodbyeconfig"],
  usage: "leaveconfig [on | off | message <texte> | test]",
  category: "server",
  type: "both",
  permissions: ["SendMessages", "ManageGuild"],
  cooldown: 4,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ⚠️ Serveur uniquement.");

    const cfg = getGuildConfig(message.guild.id);
    const sub = (args[0] || "").toLowerCase();
    const leave = cfg.leave || { enabled: false, channelId: message.channel.id, message: "{user} a quitté {server}." };

    if (!sub || sub === "show") {
      return message.channel.send(
        `> 👋 **Départ** — ${leave.enabled ? "actif" : "inactif"}\n` +
          `> Salon : ${leave.channelId ? `<#${leave.channelId}>` : "non défini"}\n` +
          `> Message : ${leave.message}\n` +
          `> Variables : \`{user}\`, \`{server}\`, \`{count}\``
      );
    }

    if (sub === "on" || sub === "off") {
      leave.enabled = sub === "on";
      if (leave.enabled && !leave.channelId) leave.channelId = message.channel.id;
      cfg.leave = leave;
      saveServers();
      return message.channel.send(`> 👋 Message de départ ${leave.enabled ? "activé" : "désactivé"}.`);
    }

    if (sub === "message") {
      const text = args.slice(1).join(" ").trim();
      if (!text) return message.channel.send(`> ℹ️ \`${client.prefix}leaveconfig message <texte>\``);
      leave.message = text.slice(0, 500);
      cfg.leave = leave;
      saveServers();
      return message.channel.send("> ✏️ Message de départ mis à jour.");
    }

    if (sub === "test") {
      const channel = client.channels.cache.get(leave.channelId) || message.channel;
      const text = (leave.message || "")
        .replace(/\{user\}/g, message.author.toString())
        .replace(/\{server\}/g, message.guild.name)
        .replace(/\{count\}/g, String(message.guild.memberCount ?? 0));
      try {
        await channel.send(text);
        return message.channel.send("> 🧪 Message de départ testé.");
      } catch (err) {
        return message.channel.send(`> ❌ Envoi impossible (${err.message}).`);
      }
    }

    return message.channel.send(`> ⚠️ Sous-commande inconnue : \`${sub}\`.`);
  },
};
