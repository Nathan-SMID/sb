export default {
  name: "threadrename",
  description: "Renomme le thread courant",
  aliases: ["renamethread"],
  usage: "threadrename <nouveau nom>",
  category: "server",
  type: "both",
  permissions: ["SendMessages", "ManageThreads"],
  cooldown: 3,

  async execute(client, message, args) {
    const name = args.join(" ").trim();
    if (!name) return message.channel.send(`> ❌ Usage : \`${client.prefix}threadrename <nom>\``);
    if (typeof message.channel.setName !== "function") {
      return message.channel.send("> ❌ Ce salon n'est pas un thread.");
    }
    try {
      await message.channel.setName(name.slice(0, 100));
      await message.channel.send(`> ✏️ Thread renommé : **${name.slice(0, 100)}**`);
    } catch (error) {
      await message.channel.send(`> ❌ Impossible de renommer : ${error.message}`);
    }
  },
};
