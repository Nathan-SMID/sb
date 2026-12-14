export default {
  name: "emojiadd",
  description: "Ajoute un emoji au serveur (URL ou emoji existant)",
  aliases: ["addemoji", "emojicreate"],
  usage: "emojiadd <nom> <url|emoji>",
  category: "server",
  type: "both",
  permissions: ["SendMessages", "ManageEmojisAndStickers"],
  cooldown: 4,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");

    const name = (args[0] || "").replace(/[^a-zA-Z0-9_]/g, "").slice(0, 32);
    const src = args[1] || "";
    if (!name || !src) return message.channel.send(`> ❌ Usage : \`${client.prefix}emojiadd <nom> <url|emoji>\``);

    let url = src;
    const m = src.match(/<a?:([^:]+):(\d+)>/);
    if (m) url = `https://cdn.discordapp.com/emojis/${m[2]}.${src.startsWith("<a:") ? "gif" : "png"}`;

    if (!/^https?:\/\//.test(url)) return message.channel.send("> ❌ Fournis une URL d'image ou un emoji.");

    try {
      const emoji = await message.guild.emojis.create(url, name);
      await message.channel.send(`> ✅ Emoji ajouté : ${emoji} (\`${emoji.name}\`)`);
    } catch (error) {
      await message.channel.send(`> ❌ Impossible d'ajouter l'emoji : ${error.message}`);
    }
  },
};
