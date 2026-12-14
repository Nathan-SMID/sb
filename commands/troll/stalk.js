import { cleanId } from "../../utils/SelfKit.js";

export default {
  name: "stalk",
  aliases: ["voicestalk", "vstalk"],
  description: "Affiche où un utilisateur est en vocal et avec qui.",
  usage: "stalk <ID>",
  category: "troll",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    const id = message.mentions?.users?.first()?.id || cleanId(args[0]);
    if (!id) return message.channel.send("> Usage: `stalk <ID>`");
    const member = await message.guild.members.fetch(id).catch(() => null);
    if (!member) return message.channel.send("> Membre introuvable.");
    const channelId = member.voice?.channelId;
    if (!channelId) return message.channel.send(`> <@${id}> n'est pas en vocal.`);
    const channel = message.guild.channels.cache.get(channelId);
    const others = [...(channel?.members?.values() || [])].filter(m => m.id !== id).map(m => `<@${m.id}>`);
    return message.channel.send(
      `> <@${id}> est dans <#${channelId}> (${channel?.name || "vocal"})\n> Avec: ${others.length ? others.join(", ") : "personne d'autre"}.`
    );
  },
};
