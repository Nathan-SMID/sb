export default {
  name: "threadcreate",
  description: "Crée un thread dans le salon",
  aliases: ["newthread", "createthread"],
  usage: "threadcreate <nom>",
  category: "server",
  type: "both",
  permissions: ["SendMessages", "CreatePublicThreads"],
  cooldown: 3,

  async execute(client, message, args) {
    const name = args.join(" ").trim();
    if (!name) return message.channel.send(`> ❌ Usage : \`${client.prefix}threadcreate <nom>\``);
    if (!message.guild) return message.channel.send("> ❌ Serveur uniquement.");

    try {
      if (typeof message.startThread === "function") {
        const thread = await message.startThread({ name: name.slice(0, 100), autoArchiveDuration: 1440 });
        return message.channel.send(`> 🧵 Thread créé : <#${thread.id}>`);
      }
      const thread = await message.channel.threads.create({ name: name.slice(0, 100), autoArchiveDuration: 1440 });
      await message.channel.send(`> 🧵 Thread créé : <#${thread.id}>`);
    } catch (error) {
      await message.channel.send(`> ❌ Impossible de créer le thread : ${error.message}`);
    }
  },
};
