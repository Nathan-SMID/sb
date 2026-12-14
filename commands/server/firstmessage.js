export default {
  name: "firstmessage",
  description: "Récupère le premier message d'un salon",
  aliases: ["channelfirst", "oldestmessage"],
  usage: "firstmessage [#salon]",
  category: "server",
  type: "both",
  permissions: ["SendMessages", "ReadMessageHistory"],
  cooldown: 4,

  async execute(client, message, args) {
    const channel = message.mentions.channels.first() || message.channel;

    try {
      const fetched = await channel.messages.fetch({ limit: 1, after: "0" });
      const first = fetched.first();

      if (!first) {
        return message.channel.send(`> ❌ Aucun message trouvé dans ${channel}.`);
      }

      const content = first.content?.slice(0, 1000) || "(sans texte)";
      await message.channel.send(
        `> 📜 **Premier message de ${channel}**\n` +
          `> Auteur : **${first.author?.tag}**\n` +
          `> Date : ${first.createdAt.toLocaleString()}\n` +
          `> Lien : <${first.url}>\n\n` +
          `> ${content}`
      );
    } catch (error) {
      await message.channel.send(`> ❌ Impossible de récupérer le premier message : ${error.message}`);
    }
  },
};
