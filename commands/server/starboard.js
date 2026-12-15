import { getGuildConfig, saveServers } from "../../utils/ServerConfig.js";

export default {
  name: "starboard",
  description: "Configure le tableau de messages mis en valeur par les réactions",
  aliases: ["starboardset", "starb", "starconfig"],
  usage: "starboard [on | off | channel #salon | emoji <emoji> | seuil <n>]",
  category: "server",
  type: "both",
  permissions: ["SendMessages", "ManageGuild"],
  cooldown: 4,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ⚠️ Serveur uniquement.");

    const cfg = getGuildConfig(message.guild.id);
    const sub = (args[0] || "").toLowerCase();
    const sb = cfg.starboard || { enabled: false, channelId: null, emoji: "⭐", threshold: 3, board: [] };

    if (!sub || sub === "show") {
      return message.channel.send(
        `> ⭐ **Starboard** — ${sb.enabled ? "actif" : "inactif"}\n` +
          `> Salon : ${sb.channelId ? `<#${sb.channelId}>` : "non défini"} • Emoji : ${sb.emoji} • Seuil : ${sb.threshold}\n` +
          `> Messages déjà publiés : ${(sb.board || []).length}`
      );
    }

    if (sub === "on" || sub === "off") {
      sb.enabled = sub === "on";
      if (sb.enabled && !sb.channelId) sb.channelId = message.channel.id;
      cfg.starboard = sb;
      saveServers();
      return message.channel.send(`> ⭐ Starboard ${sb.enabled ? "activé" : "désactivé"}.`);
    }

    if (sub === "channel") {
      const ch = message.mentions?.channels?.first();
      if (!ch) return message.channel.send(`> ℹ️ Mentionne un salon : \`${client.prefix}starboard channel #salon\``);
      sb.channelId = ch.id;
      cfg.starboard = sb;
      saveServers();
      return message.channel.send(`> ⭐ Salon du starboard : <#${ch.id}>.`);
    }

    if (sub === "emoji") {
      if (!args[1]) return message.channel.send("> ℹ️ Fournis un emoji.");
      sb.emoji = args[1];
      cfg.starboard = sb;
      saveServers();
      return message.channel.send(`> ⭐ Emoji réglé : ${sb.emoji}`);
    }

    if (sub === "seuil" || sub === "threshold") {
      sb.threshold = Math.min(Math.max(parseInt(args[1], 10) || 3, 1), 50);
      cfg.starboard = sb;
      saveServers();
      return message.channel.send(`> ⭐ Seuil réglé à ${sb.threshold} réaction(s).`);
    }

    if (sub === "reset") {
      sb.board = [];
      cfg.starboard = sb;
      saveServers();
      return message.channel.send("> 🧹 Liste des messages publiés vidée.");
    }

    return message.channel.send(`> ⚠️ Sous-commande inconnue : \`${sub}\`.`);
  },
};
