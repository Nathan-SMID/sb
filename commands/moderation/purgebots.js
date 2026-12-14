import { purgeMatching } from "../../utils/PurgeKit.js";

export default {
  name: "purgebots",
  description: "Supprime les messages des bots",
  aliases: ["cleanbots"],
  usage: "purgebots [nombre]",
  category: "moderation",
  type: "both",
  permissions: ["SendMessages", "ManageMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");
    const limit = parseInt(args[0], 10) || 50;
    const { deleted, scanned } = await purgeMatching(message, m => m.author?.bot, limit);
    await message.channel.send(`> 🧹 ${deleted} message(s) de bots supprimé(s) sur ${scanned} scannés.`);
  },
};
