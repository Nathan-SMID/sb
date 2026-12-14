export default {
  name: "serveremojis",
  description: "Liste les emojis du serveur",
  aliases: ["emojislist", "guildemojis"],
  usage: "serveremojis",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");
    const emojis = message.guild.emojis.cache;
    if (!emojis.size) return message.channel.send("> ℹ️ Aucun emoji personnalisé.");

    const list = [...emojis.values()];
    const staticE = list.filter(e => !e.animated).length;
    const animated = list.length - staticE;
    const shown = list.slice(0, 40).map(e => e.toString()).join(" ");

    await message.channel.send(
      `> 😀 **Emojis (${emojis.size})** — ${staticE} statiques, ${animated} animés\n\n${shown}${list.length > 40 ? `\n… et ${list.length - 40} autres` : ""}`.slice(0, 1900)
    );
  },
};
