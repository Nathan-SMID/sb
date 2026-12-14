export default {
  name: "stickerlist",
  description: "Liste les stickers du serveur",
  aliases: ["stickers", "liststickers"],
  usage: "stickerlist",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");

    const cache = message.guild.stickers?.cache;
    if (!cache || !cache.size) return message.channel.send("> ℹ️ Aucun sticker sur ce serveur.");

    const list = [...cache.values()].slice(0, 30);
    const lines = list.map((s, i) => `**${i + 1}.** ${s.name} — \`${s.id}\` (${s.format ?? "?"})`);

    await message.channel.send(
      `> 🎨 **Stickers (${cache.size})**\n\n${lines.join("\n")}`.slice(0, 1900)
    );
  },
};
