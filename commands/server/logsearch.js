export default {
  name: "logsearch",
  description: "Rechercher dans les logs d'audit",
  usage: "logsearch [type] [user_id]",
  category: "server",
  rank: 1,
  type: "server_only",
  permissions: ["ViewAuditLog"],
  cooldown: 10,

  async execute(client, message) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    try {
      const logs = await message.guild.fetchAuditLogs({ limit: 20 }).catch(() => null);
      if (!logs?.entries?.size) return message.channel.send("> Aucun log d’audit accessible.");
      const lines = [...logs.entries.values()].slice(0, 10).map(e => `> \`${e.action}\` par <@${e.executorId || "?"}>`);
      return message.channel.send(lines.join("\n"));
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
