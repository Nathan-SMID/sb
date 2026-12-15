import { getGuildConfig, saveServers } from "../../utils/ServerConfig.js";

export default {
  name: "filterrealtime",
  description: "Active ou désactive le filtre de messages en temps réel",
  aliases: ["realtimefilter", "autofilter"],
  usage: "filterrealtime [on | off]",
  category: "moderation",
  type: "both",
  permissions: ["SendMessages", "ManageGuild"],
  cooldown: 5,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ⚠️ Serveur uniquement.");

    const cfg = getGuildConfig(message.guild.id);
    const sub = (args[0] || "").toLowerCase();

    if (!sub || sub === "show") {
      return message.channel.send(
        `> 🛡️ **Filtre temps réel** — ${cfg.realtimeFilter?.enabled ? "actif" : "inactif"}\n` +
          `> Règles utilisées : celles de \`automod\` (mots, invitations, liens).`
      );
    }

    if (!["on", "off"].includes(sub)) {
      return message.channel.send(`> ℹ️ \`${client.prefix}filterrealtime on|off\``);
    }

    cfg.realtimeFilter = { enabled: sub === "on", at: Date.now() };
    saveServers();
    await message.channel.send(
      `> 🛡️ Filtre temps réel ${sub === "on" ? "activé" : "désactivé"}.` +
        (sub === "on" ? "\n> Les messages violant les règles `automod` seront supprimés à l'envoi." : "")
    );
  },
};

export { saveServers };
