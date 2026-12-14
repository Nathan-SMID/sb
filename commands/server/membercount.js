export default {
  name: "membercount",
  description: "Compte les membres, bots et présences du serveur",
  aliases: ["countmembers", "nbrmembres"],
  usage: "membercount",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");

    const members = message.guild.members.cache;
    const values = [...members.values()];
    const bots = values.filter(m => m.user?.bot).length;
    const humans = members.size - bots;

    const status = { online: 0, idle: 0, dnd: 0, offline: 0 };
    for (const m of values) {
      const s = m.presence?.status || "offline";
      if (s in status) status[s]++;
    }
    const known = status.online + status.idle + status.dnd + status.offline;

    await message.channel.send(
      `> 👥 **${message.guild.name}**\n` +
        `> Total : **${message.guild.memberCount}** (${humans} humains • ${bots} bots)\n` +
        (known
          ? `> 🟢 ${status.online} • 🌙 ${status.idle} • ⛔ ${status.dnd} • ⚫ ${status.offline}`
          : `> ℹ️ Présences indisponibles (cache vide).`)
    );
  },
};
