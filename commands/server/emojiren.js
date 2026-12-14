function findEmoji(guild, input) {
  const m = input.match(/:(\d+)>/);
  const id = m ? m[1] : input.replace(/\D/g, "");
  return guild.emojis.cache.get(id);
}

export default {
  name: "emojiren",
  description: "Renomme un emoji du serveur",
  aliases: ["renameemoji"],
  usage: "emojiren <emoji|ID> <nouveau nom>",
  category: "server",
  type: "both",
  permissions: ["SendMessages", "ManageEmojisAndStickers"],
  cooldown: 3,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");
    const emoji = findEmoji(message.guild, args[0] || "");
    const name = (args[1] || "").replace(/[^a-zA-Z0-9_]/g, "").slice(0, 32);
    if (!emoji || !name) return message.channel.send(`> ❌ Usage : \`${client.prefix}emojiren <emoji> <nom>\``);

    try {
      const updated = await emoji.setName(name);
      await message.channel.send(`> ✅ Emoji renommé : ${updated} (\`${updated.name}\`)`);
    } catch (error) {
      await message.channel.send(`> ❌ Impossible de renommer : ${error.message}`);
    }
  },
};
