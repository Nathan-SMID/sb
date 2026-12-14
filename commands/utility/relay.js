export default {
  name: "relay",
  description: "Système de relay automatique de codes",
  usage: "relay add <botId> <channelInput> <channelCode> | relay list | relay remove <id> | relay toggle <id>",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message) {
    return message.channel.send("> ⚠️ relay: non implémenté dans ce build.");
  },
};
