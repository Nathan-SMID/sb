import { purgeMatching } from "../../utils/PurgeKit.js";

export default {
  name: "purgehumans",
  description: "Supprime les messages des membres humains (hors bots et hors toi)",
  aliases: ["purgehum", "purgemembers"],
  usage: "purgehumans [nombre]",
  category: "moderation",
  type: "both",
  permissions: ["SendMessages", "ManageMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ⚠️ Serveur uniquement.");

    const limit = parseInt(args[0], 10) || 50;
    const selfId = client.user?.id;

    const { deleted, scanned } = await purgeMatching(
      message,
      (m) => !m.author?.bot && m.author?.id !== selfId,
      limit
    );

    await message.channel.send(`> 🧹 **${deleted}** message(s) humain(s) supprimé(s) sur **${scanned}** scanné(s).`);
  },
};
