export default {
  name: "message",
  description: "Envoie un message programmé à une heure ou après un délai",
  usage: "message <délai|heure> <texte> [#salon]",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message) {
    return message.channel.send("> ⚠️ message programmé: non implémenté (nécessite scheduler).");
  },
};
