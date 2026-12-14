import { purgeMatching } from "../../utils/PurgeKit.js";

export default {
  name: "purgebefore",
  description: "Supprime les messages antérieurs à une date",
  aliases: ["cleanbefore"],
  usage: "purgebefore <AAAA-MM-JJ|JJ/MM/AAAA> [nombre]",
  category: "moderation",
  type: "both",
  permissions: ["SendMessages", "ManageMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");
    if (!args[0]) return message.channel.send(`> ❌ Usage : \`${client.prefix}purgebefore 2026-01-01 [nombre]\``);

    let date;
    const m = args[0].match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    date = m ? new Date(`${m[3]}-${m[2]}-${m[1]}`) : new Date(args[0]);
    if (isNaN(date)) return message.channel.send("> ❌ Date invalide.");

    const limit = parseInt(args[1], 10) || 100;
    const { deleted, scanned } = await purgeMatching(message, msg => msg.createdAt < date, limit);
    await message.channel.send(`> 🧹 ${deleted} message(s) antérieur(s) au ${date.toLocaleDateString()} supprimé(s) sur ${scanned} scannés.`);
  },
};
