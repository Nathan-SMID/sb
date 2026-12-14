export default {
  name: "sb",
  description: "Envoie le lien du S3LFB0T",
  usage: "sb",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    return message.channel.send("> **S3LFB0T** — https://discord.gg/K93ttZYEH");
  },
};
