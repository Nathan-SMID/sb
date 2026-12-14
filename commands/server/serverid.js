export default {
  name: "serverid",
  description: "Affiche l'ID du serveur",
  aliases: ["guildid"],
  usage: "serverid",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");
    await message.channel.send(`> 🆔 **${message.guild.name}**\n> \`${message.guild.id}\``);
  },
};
