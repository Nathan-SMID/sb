import { purgeMatching } from "../../utils/PurgeKit.js";

export default {
  name: "cleanmentions",
  description: "Supprime les messages contenant des mentions",
  aliases: ["purgementions"],
  usage: "cleanmentions [nombre]",
  category: "moderation",
  type: "both",
  permissions: ["SendMessages", "ManageMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");
    const limit = parseInt(args[0], 10) || 50;
    const { deleted, scanned } = await purgeMatching(
      message,
      m => (m.mentions?.users?.size || 0) > 0 || (m.mentions?.roles?.size || 0) > 0,
      limit
    );
    await message.channel.send(`> 🧹 ${deleted} message(s) avec mention supprimé(s) sur ${scanned} scannés.`);
  },
};
