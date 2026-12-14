export default {
  name: "dailydm",
  description: "Envoie un message en DM à quelqu'un chaque jour à une heure fixe",
  usage: "dailydm <message> <heure> <@personne|id> | liste | pause <id> | reprendre <id> | message <id> <texte> | suppr <id>",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 10,

  async execute(client, message) {
    return message.channel.send("> ⚠️ dailydm: nécessite un scheduler persistant (non activé ici).");
  },
};
