import { purgeMatching } from "../../utils/PurgeKit.js";

export default {
  name: "cleanlinks",
  description: "Supprime les messages contenant des liens",
  aliases: ["purgelinks", "purgeurls"],
  usage: "cleanlinks [nombre]",
  category: "moderation",
  type: "both",
  permissions: ["SendMessages", "ManageMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");
    const limit = parseInt(args[0], 10) || 50;
    const re = /https?:\/\/\S+/i;
    const { deleted, scanned } = await purgeMatching(message, m => re.test(m.content || ""), limit);
    await message.channel.send(`> 🧹 ${deleted} message(s) avec lien supprimé(s) sur ${scanned} scannés.`);
  },
};
