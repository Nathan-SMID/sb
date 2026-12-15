export default {
  name: "channelposition",
  description: "Déplace un salon dans la liste",
  aliases: ["movechannel", "channelloc"],
  usage: "channelposition <#salon|ID> <position>",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");

    const mention = message.mentions?.channels?.first();
    const channel = mention || message.guild.channels.cache.get((args[0] || "").replace(/\D/g, ""));

    if (!channel) return message.channel.send(`> ❌ Usage : \`${client.prefix}channelposition #salon 3\``);

    const posArg = mention ? args[0] : args[1];
    const position = parseInt(posArg, 10);

    if (isNaN(position) || position < 0 || position > 50) {
      return message.channel.send("> ❌ Position invalide (0-50).");
    }

    try {
      await channel.setPosition(position, { reason: `Demandé par ${message.author.username}` });
      await message.channel.send(`> 📍 **${channel.name}** déplacé en position **${position}**.`);
    } catch (err) {
      await message.channel.send(`> ❌ Déplacement impossible (${err.message}).`);
    }
  },
};
