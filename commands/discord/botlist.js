export default {
  name: "botlist",
  description: "Liste les bots présents sur le serveur",
  aliases: ["listbots", "botmembers"],
  usage: "botlist",
  category: "discord",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");

    const bots = [...message.guild.members.cache.values()].filter(m => m.user?.bot);

    if (!bots.length) return message.channel.send("> ℹ️ Aucun bot visible dans le cache.");

    bots.sort((a, b) => (a.user.username || "").localeCompare(b.user.username || ""));
    const lines = bots.slice(0, 30).map(m => `> 🤖 **${m.user.username}** — \`${m.id}\``);

    await message.channel.send(
      `> 🤖 **${bots.length} bot(s)** sur ${message.guild.name}\n${lines.join("\n")}`.slice(0, 1900)
    );
  },
};
