export default {
  name: "threadlist",
  description: "Liste les threads actifs du serveur",
  aliases: ["threads", "listthreads"],
  usage: "threadlist",
  category: "server",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message) {
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");
    try {
      let threads;
      if (message.guild.channels?.fetchActiveThreads) {
        threads = await message.guild.channels.fetchActiveThreads();
        threads = threads.threads;
      } else {
        threads = message.guild.channels.cache.filter(c => c.isThread && c.isThread() && !c.archived);
      }

      const list = [...threads.values()];
      if (!list.length) return message.channel.send("> ℹ️ Aucun thread actif.");

      const lines = list.slice(0, 30).map((t, i) => `**${i + 1}.** ${t.name} — <#${t.id}> (${t.memberCount ?? "?"} membres)`);
      await message.channel.send(`> 🧵 **Threads actifs (${list.length})**\n\n${lines.join("\n")}`.slice(0, 1900));
    } catch (error) {
      await message.channel.send(`> ❌ Impossible de lister les threads : ${error.message}`);
    }
  },
};
