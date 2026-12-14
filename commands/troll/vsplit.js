import { cleanId } from "../../utils/SelfKit.js";

export default {
  name: "vsplit",
  description: "Déplace tous les membres d'un salon vocal vers des salons vocaux aléatoires dans une catégorie.",
  usage: "vsplit <sourceChannelID> <categoryID>",
  category: "troll",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 10,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    const sourceId = cleanId(args[0]);
    const categoryId = cleanId(args[1]);
    if (!sourceId || !categoryId) return message.channel.send("> Usage: `vsplit <sourceChannelID> <categoryID>`");
    const source = message.guild.channels.cache.get(sourceId);
    if (!source || source.type !== 2) return message.channel.send("> Salon source invalide (vocal).");
    const targets = message.guild.channels.cache
      .filter(ch => ch.type === 2 && ch.parentId === categoryId)
      .map(ch => ch.id);
    if (!targets.length) return message.channel.send("> Aucun salon vocal dans cette catégorie.");

    const members = [...(source.members?.values() || [])].filter(m => m.id !== client.user?.id);
    if (!members.length) return message.channel.send("> Aucun membre à déplacer.");

    let moved = 0;
    for (const member of members) {
      const dest = targets[Math.floor(Math.random() * targets.length)];
      try {
        await member.voice.setChannel(dest);
        moved++;
      } catch (e) {}
    }
    return message.channel.send(`> ✅ ${moved} membre(s) déplacé(s) dans ${targets.length} salon(s).`);
  },
};
