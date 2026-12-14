import { purgeMatching } from "../../utils/PurgeKit.js";

export default {
  name: "purgeusers",
  description: "Supprime les messages d'un utilisateur",
  aliases: ["cleanuser", "purgeuser"],
  usage: "purgeusers <@membre|ID> [nombre]",
  category: "moderation",
  type: "both",
  permissions: ["SendMessages", "ManageMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");
    const user = message.mentions?.users?.first();
    const id = user?.id || (args[0] || "").replace(/[<@!>]/g, "");
    if (!/^\d{15,20}$/.test(id)) return message.channel.send(`> ❌ Mentionne un membre : \`${client.prefix}purgeusers @membre 50\``);

    const limit = parseInt(args.find(a => /^\d+$/.test(a)), 10) || 50;
    const { deleted, scanned } = await purgeMatching(message, m => m.author?.id === id, limit);
    await message.channel.send(`> 🧹 ${deleted} message(s) de <@${id}> supprimé(s) sur ${scanned} scannés.`);
  },
};
