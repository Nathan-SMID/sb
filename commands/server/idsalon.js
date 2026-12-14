import { resolveChannel } from "../../utils/ServerKit.js";

export default {
  name: "idsalon",
  description: "Commande Idsalon",
  usage: "idsalon [#salon]",
  category: "server",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const channel = resolveChannel(client, message, args[0]);
    if (!channel) return message.channel.send("> Salon introuvable.");
    return message.channel.send(`> **${channel.name || "salon"}** — \`${channel.id}\``);
  },
};
