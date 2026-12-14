export default {
  name: "serverinvites",
  description: "Liste les invitations du serveur",
  aliases: ["invites", "invitelist"],
  usage: "serverinvites",
  category: "server",
  type: "both",
  permissions: ["SendMessages", "ManageGuild"],
  cooldown: 4,

  async execute(client, message) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");
    try {
      const invites = await message.guild.invites.fetch();
      if (!invites.size) return message.channel.send("> ℹ️ Aucune invitation active.");

      const lines = [...invites.values()].slice(0, 20).map((inv, i) =>
        `**${i + 1}.** \`${inv.code}\` → #${inv.channel?.name ?? "?"} • ${inv.uses ?? 0} utilisations • par ${inv.inviter?.tag ?? "inconnu"}`
      );
      await message.channel.send(
        `> 📨 **Invitations (${invites.size})**\n\n${lines.join("\n")}${invites.size > 20 ? `\n… et ${invites.size - 20} autres` : ""}`.slice(0, 1900)
      );
    } catch (error) {
      await message.channel.send(`> ❌ Impossible de récupérer les invitations : ${error.message}`);
    }
  },
};
