import { purgeMatching } from "../../utils/PurgeKit.js";

export default {
  name: "purgeembeds",
  description: "Supprime les messages contenant des embeds",
  aliases: ["cleanembeds"],
  usage: "purgeembeds [nombre]",
  category: "moderation",
  type: "both",
  permissions: ["SendMessages", "ManageMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");
    const limit = parseInt(args[0], 10) || 50;
    const { deleted, scanned } = await purgeMatching(message, m => (m.embeds?.length || 0) > 0, limit);
    await message.channel.send(`> 🧹 ${deleted} message(s) avec embed supprimé(s) sur ${scanned} scannés.`);
  },
};
