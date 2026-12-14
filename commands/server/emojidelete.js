function findEmoji(guild, input) {
  const m = input.match(/:(\d+)>/);
  const id = m ? m[1] : input.replace(/\D/g, "");
  return guild.emojis.cache.get(id);
}

export default {
  name: "emojidelete",
  description: "Supprime un emoji du serveur",
  aliases: ["delemoji", "emoji del"],
  usage: "emojidelete <emoji|ID>",
  category: "server",
  type: "both",
  permissions: ["SendMessages", "ManageEmojisAndStickers"],
  cooldown: 3,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");
    const emoji = findEmoji(message.guild, args[0] || "");
    if (!emoji) return message.channel.send(`> ❌ Emoji introuvable.`);

    try {
      const name = emoji.name;
      await emoji.delete();
      await message.channel.send(`> 🗑️ Emoji **${name}** supprimé.`);
    } catch (error) {
      await message.channel.send(`> ❌ Impossible de supprimer : ${error.message}`);
    }
  },
};
