export default {
  name: "auditlog",
  description: "Affiche les dernières entrées du journal d'audit du serveur",
  aliases: ["audits", "serveraudit"],
  usage: "auditlog [nombre]",
  category: "server",
  type: "both",
  permissions: ["SendMessages", "ViewAuditLog"],
  cooldown: 8,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ⚠️ Serveur uniquement.");
    if (!message.guild.permissionsFor?.(client.user)?.has?.("ViewAuditLog")) {
      return message.channel.send("> ⚠️ Permission « voir le journal d'audit » absente.");
    }

    const limit = Math.min(Math.max(parseInt(args[0], 10) || 10, 1), 25);

    try {
      const logs = await message.guild.fetchAuditLogs({ limit });
      const entries = [...(logs?.entries?.values?.() || [])];

      if (!entries.length) return message.channel.send("> 📓 Journal d'audit vide.");

      const lines = entries.slice(0, limit).map((e) => {
        const who = e.executor?.tag || e.executor?.username || "?";
        const target = e.target?.tag || e.target?.name || e.target?.id || "?";
        const reason = (e.reason || "").replace(/\s+/g, " ").slice(0, 60);
        return `> **${e.action}** — ${who} → ${target}${reason ? ` • ${reason}` : ""}`;
      });

      await message.channel.send(
        `> 📓 **Journal d'audit** (${entries.length})\n${lines.join("\n")}`.slice(0, 1900)
      );
    } catch (err) {
      await message.channel.send(`> ❌ Journal indisponible (${err.message}).`);
    }
  },
};
