export default {
  name: "serverowner",
  description: "Affiche le propriétaire du serveur",
  aliases: ["owner", "guildowner"],
  usage: "serverowner",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");

    const ownerId = message.guild.ownerId;
    const owner = await client.users.fetch(ownerId).catch(() => null);

    await message.channel.send(
      `> 👑 **Propriétaire de ${message.guild.name}**\n` +
        `> ${owner ? `${owner.tag} (<@${ownerId}>)` : `<@${ownerId}>`}\n` +
        `> ID : \`${ownerId}\``
    );
  },
};
