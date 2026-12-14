export default {
  name: "lastseen",
  description: "Dernière activité d'un membre dans le salon",
  aliases: ["lastmsg", "lastactive"],
  usage: "lastseen [@membre|ID]",
  category: "server",
  type: "both",
  permissions: ["SendMessages", "ReadMessageHistory"],
  cooldown: 4,

  async execute(client, message, args) {
    let target = message.mentions.users.first();

    if (!target && args[0]) {
      const id = args[0].replace(/[<@!>]/g, "");
      target = await client.users.fetch(id).catch(() => null);
    }
    if (!target) target = message.author;

    try {
      const messages = await message.channel.messages.fetch({ limit: 100 });
      const found = messages.filter(m => m.author?.id === target.id).first();

      if (!found) {
        return message.channel.send(
          `> ℹ️ **${target.tag}** n'a aucun message dans les 100 derniers de ce salon.`
        );
      }

      const diff = Date.now() - found.createdAt.getTime();
      const mins = Math.floor(diff / 60000);
      const hours = Math.floor(mins / 60);
      const days = Math.floor(hours / 24);

      let ago = `${Math.floor(diff / 1000)}s`;
      if (days > 0) ago = `${days}j ${hours % 24}h`;
      else if (hours > 0) ago = `${hours}h ${mins % 60}m`;
      else if (mins > 0) ago = `${mins}m`;

      await message.channel.send(
        `> 👁️ **Dernière activité de ${target.tag}**\n` +
          `> Il y a : **${ago}**\n` +
          `> Date : ${found.createdAt.toLocaleString()}\n` +
          `> Lien : <${found.url}>`
      );
    } catch (error) {
      await message.channel.send(`> ❌ Impossible de scanner l'historique : ${error.message}`);
    }
  },
};
