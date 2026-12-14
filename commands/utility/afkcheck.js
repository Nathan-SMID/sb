export default {
  name: "afkcheck",
  description: "Envoie un message avec compteur en boucle dans un salon",
  usage: "afkcheck <start/stop/status> [channel_id] [msg] [delai] [keep/clean]",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    return message.channel.send("> ⚠️ afkcheck: version simplifiée non activée dans ce build (nécessite scheduler dédié).");
  },
};
