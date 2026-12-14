export default {
  name: "invitecreate",
  description: "Crée une invitation pour le salon",
  aliases: ["newinvite", "createinvite"],
  usage: "invitecreate [durée_sec] [max_uses]",
  category: "server",
  type: "both",
  permissions: ["SendMessages", "CreateInstantInvite"],
  cooldown: 4,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");

    const maxAge = Math.max(0, parseInt(args[0], 10) || 0); // 0 = jamais
    const maxUses = Math.max(0, parseInt(args[1], 10) || 0); // 0 = illimité

    try {
      const invite = await message.channel.createInvite({ maxAge, maxUses, unique: true });
      await message.channel.send(
        `> 🔗 **Invitation créée**\n` +
          `> ${invite.url}\n` +
          `> Expire : ${maxAge ? `${maxAge}s` : "jamais"} • Utilisations : ${maxUses || "∞"}`
      );
    } catch (error) {
      await message.channel.send(`> ❌ Impossible de créer l'invitation : ${error.message}`);
    }
  },
};
