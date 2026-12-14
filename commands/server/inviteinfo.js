export default {
  name: "inviteinfo",
  description: "Infos sur une invitation",
  aliases: ["checkinvite", "invite"],
  usage: "inviteinfo <code>",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const code = (args[0] || "").replace(/.*discord\.gg\//, "").replace(/.*\/invite\//, "").trim();
    if (!code) return message.channel.send(`> ❌ Usage : \`${client.prefix}inviteinfo <code|lien>\``);

    try {
      const invite = await client.fetchInvite(code);
      await message.channel.send(
        `> 🔗 **Invitation \`${invite.code}\`**\n` +
          `> Serveur : **${invite.guild?.name ?? "inconnu"}**\n` +
          `> Salon : #${invite.channel?.name ?? "?"}\n` +
          `> Membres en ligne : ${invite.presenceCount ?? "?"}\n` +
          `> Par : ${invite.inviter?.tag ?? "inconnu"}`
      );
    } catch (error) {
      await message.channel.send(`> ❌ Invitation invalide ou expirée : ${error.message}`);
    }
  },
};
