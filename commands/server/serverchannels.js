export default {
  name: "serverchannels",
  description: "Liste les salons du serveur",
  aliases: ["channelslist", "guildchannels"],
  usage: "serverchannels",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");

    const channels = message.guild.channels.cache;
    const count = (type) => [...channels.values()].filter(c => c.type === type).length;

    const text = count("GUILD_TEXT");
    const voice = count("GUILD_VOICE");
    const category = count("GUILD_CATEGORY");
    const forum = count("GUILD_FORUM");
    const stage = count("GUILD_STAGE_VOICE");

    const shown = [...channels.values()]
      .filter(c => c.type === "GUILD_TEXT")
      .slice(0, 40)
      .map(c => `<#${c.id}>`)
      .join(" ");

    await message.channel.send(
      `> 📁 **Salons (${channels.size})**\n` +
        `> Texte : ${text} • Vocal : ${voice} • Catégories : ${category}` +
        (forum ? ` • Forums : ${forum}` : "") +
        (stage ? ` • Stages : ${stage}` : "") +
        `\n\n${shown}`.slice(0, 1900)
    );
  },
};
