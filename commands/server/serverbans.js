export default {
  name: "serverbans",
  description: "Affiche la liste des bannissements du serveur",
  aliases: ["bans", "banlist"],
  usage: "serverbans",
  category: "server",
  type: "both",
  permissions: ["SendMessages", "BanMembers"],
  cooldown: 4,

  async execute(client, message) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");
    try {
      const bans = await message.guild.bans.fetch();
      if (!bans.size) return message.channel.send("> ✅ Aucun bannissement.");

      const lines = [...bans.values()].slice(0, 25).map((b, i) =>
        `**${i + 1}.** ${b.user.tag} \`${b.user.id}\` — ${b.reason || "aucune raison"}`
      );
      await message.channel.send(
        `> 🔨 **Bannis (${bans.size})**\n\n${lines.join("\n")}${bans.size > 25 ? `\n… et ${bans.size - 25} autres` : ""}`.slice(0, 1900)
      );
    } catch (error) {
      await message.channel.send(`> ❌ Impossible de récupérer les bans : ${error.message}`);
    }
  },
};
