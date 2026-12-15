export default {
  name: "massdm",
  description: "Envoie un message privé aux membres humains du serveur",
  aliases: ["dmall", "massmsg"],
  usage: "massdm <message> confirm",
  category: "moderation",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 30,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ⚠️ Serveur uniquement.");

    const words = [...args];
    const confirmed = words.some((w) => w.toLowerCase() === "confirm");
    if (confirmed) words.splice(words.findIndex((w) => w.toLowerCase() === "confirm"), 1);

    const text = words.join(" ").trim();
    if (!text) {
      return message.channel.send(
        `> ℹ️ Usage : \`${client.prefix}massdm ton message confirm\` (100 destinataires max par exécution).`
      );
    }

    const members = [...message.guild.members.cache.values()]
      .filter((m) => !m.user?.bot && m.id !== client.user?.id)
      .slice(0, 100);

    if (!members.length) return message.channel.send("> 📭 Aucun destinataire humain.");

    if (!confirmed) {
      return message.channel.send(
        `> ⚠️ **${members.length}** membres vont recevoir un MP. Confirme avec \`${client.prefix}massdm ${text} confirm\`.`
      );
    }

    let sent = 0;
    let failed = 0;
    for (const member of members) {
      try {
        await member.user.send(text.slice(0, 1900));
        sent++;
      } catch {
        failed++;
      }
    }

    await message.channel.send(`> ✉️ **${sent}** MP envoyé(s) • **${failed}** échec(s).`);
  },
};
