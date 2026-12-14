export default {
  name: "threadclose",
  description: "Archive (ferme) le thread courant",
  aliases: ["closethread", "threadarchive"],
  usage: "threadclose [id]",
  category: "server",
  type: "both",
  permissions: ["SendMessages", "ManageThreads"],
  cooldown: 3,

  async execute(client, message, args) {
    try {
      let thread = message.channel;
      if (args[0] && /^\d{15,20}$/.test(args[0])) {
        thread = await client.channels.fetch(args[0]).catch(() => null);
      }
      if (!thread || typeof thread.setArchived !== "function") {
        return message.channel.send("> ❌ Ce salon n'est pas un thread.");
      }
      await thread.setArchived(true);
      await message.channel.send(`> 🔒 Thread fermé.`);
    } catch (error) {
      await message.channel.send(`> ❌ Impossible de fermer le thread : ${error.message}`);
    }
  },
};
