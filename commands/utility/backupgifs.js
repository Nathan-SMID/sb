export default {
  name: "backupgifs",
  description: "Sauvegarde les GIF favoris dans un dossier local",
  usage: "backupgifs [download]",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 10,

  async execute(client, message) {
    return message.channel.send("> ⚠️ backupgifs: non implémenté (pas d’API favorites accessible).");
  },
};
