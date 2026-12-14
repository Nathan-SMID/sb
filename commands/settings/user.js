export default {
  name: "user",
  description: "Affiche le nombre de comptes connectés au bot",
  usage: "user",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    return message.channel.send([
      "> **Comptes connectés: 1**",
      `> Utilisateurs en cache: ${client.users?.cache?.size || 0}`,
      `> Serveurs: ${client.guilds?.cache?.size || 0}`,
      `> Salons: ${client.channels?.cache?.size || 0}`,
    ].join("\n"));
  },
};
