export default {
  name: "selfrename",
  description: "Se renommer sur le serveur",
  usage: "selfrename <nouveau_pseudo>",
  category: "server",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    const name = args.join(" ").trim();
    if (!name) return message.channel.send("> Usage: `selfrename <nouveau_pseudo>`");
    try {
      await message.member.setNickname(name);
      return message.channel.send(`> ✅ Pseudo: **${name}**`);
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
