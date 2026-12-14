export default {
  name: "vclogs",
  description: "Affiche les personnes ayant rejoint votre vocal (24h)",
  usage: "vclogs",
  category: "utility",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    // best-effort: use in-memory logs populated by events if present
    const logs = (client.vcLogs || []).filter(e => Date.now() - e.at < 24 * 60 * 60 * 1000).slice(-20);
    if (!logs.length) return message.channel.send("> Aucun log vocal en mémoire (24h).");
    const lines = logs.map(e => `> <@${e.userId}> ${e.action} <#${e.channelId}> <t:${Math.floor(e.at/1000)}:R>`);
    return message.channel.send(lines.join("\n").slice(0, 1900));
  },
};
