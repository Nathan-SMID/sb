export default {
  name: "threadadd",
  description: "Ajoute un membre au thread courant",
  aliases: ["addthread", "threadmemberadd"],
  usage: "threadadd <@membre|ID>",
  category: "server",
  type: "both",
  permissions: ["SendMessages", "ManageThreads"],
  cooldown: 3,

  async execute(client, message, args) {
    const user = message.mentions?.users?.first();
    const id = user?.id || (args[0] || "").replace(/[<@!>]/g, "");
    if (!/^\d{15,20}$/.test(id)) return message.channel.send(`> ❌ Mentionne un membre : \`${client.prefix}threadadd @membre\``);
    if (!message.channel.members?.add) return message.channel.send("> ❌ Ce salon n'est pas un thread.");

    try {
      await message.channel.members.add(id);
      await message.channel.send(`> ✅ <@${id}> ajouté au thread.`);
    } catch (error) {
      await message.channel.send(`> ❌ Impossible d'ajouter : ${error.message}`);
    }
  },
};
