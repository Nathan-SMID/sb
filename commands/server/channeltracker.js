import { bumpChannel, listChannels, resetChannel } from "../../utils/TrackerKit.js";

const dayLabel = (day) => new Date(`${day}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", timeZone: "UTC" });

export default {
  name: "channeltracker",
  description: "Affiche l'activité des salons suivis",
  aliases: ["chanlog", "channelstats"],
  usage: "channeltracker [list | show #salon | reset #salon]",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const gid = message.guild?.id || "dm";
    const sub = (args[0] || "").toLowerCase();

    if (sub === "reset") {
      const ch = message.mentions?.channels?.first();
      const id = ch?.id || args[1]?.replace(/[<#>]/g, "");
      if (!id) return message.channel.send(`> ℹ️ \`${client.prefix}channeltracker reset #salon\``);
      const ok = resetChannel(gid, id);
      return message.channel.send(ok ? `> 🧹 Compteur de <#${id}> remis à zéro.` : "> ⚠️ Salon non suivi.");
    }

    if (sub === "show") {
      const ch = message.mentions?.channels?.first();
      const id = ch?.id || args[1]?.replace(/[<#>]/g, "") || message.channel.id;
      const item = listChannels(gid).find((c) => c.channelId === id);
      if (!item) return message.channel.send("> 📭 Aucune activité enregistrée pour ce salon.");
      const days = Object.entries(item.days || {}).slice(-7).map(([d, n]) => `> ${dayLabel(d)} — **${n}** message(s)`);
      return message.channel.send(
        `> 📈 **Activité** — <#${id}>\n> Total : **${item.total}** message(s)\n${days.join("\n")}`
      );
    }

    const items = listChannels(gid).slice(0, 12);
    if (!items.length) return message.channel.send("> 📭 Aucune activité enregistrée.");
    const lines = items.map((c, i) => `> ${i + 1}. <#${c.channelId}> — **${c.total}** message(s)`);
    return message.channel.send(`> 📈 **Salons les plus actifs**\n${lines.join("\n")}`);
  },
};

export { bumpChannel };
