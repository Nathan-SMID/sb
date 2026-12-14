export default {
  name: "servers",
  description: "Affiche le nombre de serveurs",
  usage: "servers",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message) {
    const count = client.guilds?.cache?.size ?? 0;
    return message.channel.send(`> **Serveurs** : ${count}`);
  },
};
