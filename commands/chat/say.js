export default {
  name: "say",
  description: "Envoyer un message via un webhook",
  usage: "say <@utilisateur> <message>",
  category: "chat",
  cooldown: 5,
  async execute(client, message, args) {
    const user = message.mentions.users.first();
    const text = message.content.replace(/<@!?\d+>/g, "").trim().slice(client.prefix.length + 3).trim();
    if (!user || !text) return message.channel.send("> Usage: `say <@utilisateur> <message>`");
    try {
      await message.delete();
      const avatar = user.displayAvatarURL({ extension: "png", size: 128 });
      const webhook = await message.channel.createWebhook(user.username, { avatar });
      await webhook.send({ content: text, username: user.username, avatarURL: avatar });
      await webhook.delete();
    } catch (e) {
      return message.channel.send("> ❌ Impossible de créer le webhook (permission manquante).");
    }
  },
};
