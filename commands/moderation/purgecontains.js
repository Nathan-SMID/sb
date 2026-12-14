import { purgeMatching } from "../../utils/PurgeKit.js";

export default {
  name: "purgecontains",
  description: "Supprime les messages contenant un texte",
  aliases: ["cleancontains", "purgematch"],
  usage: "purgecontains <texte> [nombre]",
  category: "moderation",
  type: "both",
  permissions: ["SendMessages", "ManageMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");
    if (!args.length) return message.channel.send(`> ❌ Usage : \`${client.prefix}purgecontains <texte> [nombre]\``);

    const limit = parseInt(args[args.length - 1], 10);
    const hasCount = !isNaN(limit);
    const needle = (hasCount ? args.slice(0, -1) : args).join(" ").toLowerCase();
    if (!needle) return message.channel.send("> ❌ Texte manquant.");

    const { deleted, scanned } = await purgeMatching(
      message,
      m => (m.content || "").toLowerCase().includes(needle),
      hasCount ? limit : 50
    );
    await message.channel.send(`> 🧹 ${deleted} message(s) contenant « ${needle} » supprimé(s) sur ${scanned} scannés.`);
  },
};
