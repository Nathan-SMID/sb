export default {
  name: "emojirename",
  description: "Renomme un emoji du serveur",
  aliases: ["renameemoji", "emojiupdate"],
  usage: "emojirename <:emoji:|ID> <nouveau nom>",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");

    const cache = message.guild.emojis?.cache;
    if (!cache) return message.channel.send("> ⚠️ Cache des emojis indisponible.");

    const raw = args[0] || "";
    const id = raw.replace(/\D/g, "");
    const emoji = cache.get(id) || [...cache.values()].find(e => e.name?.toLowerCase() === raw.toLowerCase());

    if (!emoji) {
      return message.channel.send(
        `> ❌ Usage : \`${client.prefix}emojirename :nom: nouveau_nom\` ou \`${client.prefix}emojirename 123456789 nouveau_nom\``
      );
    }

    const name = args.slice(1).join("_").replace(/[^\w]/g, "_").slice(0, 32);
    if (!name) return message.channel.send("> ❌ Précise le nouveau nom (2-32 caractères autorisés).");

    try {
      const old = emoji.name;
      await emoji.setName(name, `Renommé par ${message.author.username}`);
      await message.channel.send(`> ✏️ Emoji **${old}** → **${name}**`);
    } catch (err) {
      await message.channel.send(`> ❌ Renommage impossible (${err.message}).`);
    }
  },
};
