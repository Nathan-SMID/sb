export default {
  name: "serverboosters",
  description: "Liste les boosters du serveur",
  aliases: ["boosters", "boostlist"],
  usage: "serverboosters",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");
    try {
      const members = await message.guild.members.fetch().catch(() => message.guild.members.cache);
      const boosters = [...members.values()].filter(m => m.premiumSince);

      if (!boosters.length) return message.channel.send("> ℹ️ Aucun booster actif.");

      const lines = boosters.slice(0, 25).map((m, i) =>
        `**${i + 1}.** ${m.user.tag} — depuis ${m.premiumSince.toLocaleDateString()}`
      );
      await message.channel.send(
        `> 💎 **Boosters (${boosters.length})** • Niveau ${message.guild.premiumTier}\n\n${lines.join("\n")}`.slice(0, 1900)
      );
    } catch (error) {
      await message.channel.send(`> ❌ Impossible de récupérer les boosters : ${error.message}`);
    }
  },
};
