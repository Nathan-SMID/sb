export default {
  name: "giveaway",
  description: "Crée et gère des giveaways par réaction.",
  usage: "giveaway [create] <durée> <gagnants> <lot> | end <message_id> | reroll <message_id> | list",
  category: "fun",
  rank: 1,
  type: "server_only",
  permissions: ["SendMessages"],
  cooldown: 10,

  async execute(client, message) {
    return message.channel.send("> ⚠️ giveaway: non implémenté dans ce build (nécessite état persistant).");
  },
};
