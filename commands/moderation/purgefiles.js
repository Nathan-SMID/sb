import { purgeMatching } from "../../utils/PurgeKit.js";

export default {
  name: "purgefiles",
  description: "Supprime les messages avec pièces jointes",
  aliases: ["cleanfiles", "purgeattachments"],
  usage: "purgefiles [nombre]",
  category: "moderation",
  type: "both",
  permissions: ["SendMessages", "ManageMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");
    const limit = parseInt(args[0], 10) || 50;
    const { deleted, scanned } = await purgeMatching(message, m => (m.attachments?.size || 0) > 0, limit);
    await message.channel.send(`> 🧹 ${deleted} message(s) avec fichier supprimé(s) sur ${scanned} scannés.`);
  },
};
