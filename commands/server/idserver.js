export default {
  name: "idserver",
  description: "Commande Idserver",
  usage: "idserver",
  category: "server",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    if (!message.guild) return message.channel.send("> Serveur uniquement.");
    return message.channel.send(`> **${message.guild.name}** — \`${message.guild.id}\``);
  },
};
