import { purgeMatching } from "../../utils/PurgeKit.js";

export default {
  name: "purgemine",
  description: "Supprime tes propres messages",
  aliases: ["cleanmine", "purgeme"],
  usage: "purgemine [nombre]",
  category: "moderation",
  type: "both",
  permissions: ["SendMessages", "ManageMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    const limit = parseInt(args[0], 10) || 50;
    const { deleted, scanned } = await purgeMatching(message, m => m.author?.id === message.author.id, limit);
    await message.channel.send(`> 🧹 ${deleted} de tes messages supprimé(s) sur ${scanned} scannés.`);
  },
};
