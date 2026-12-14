import { getSelfConfig } from "../../utils/SelfKit.js";

export default {
  name: "vars",
  description: "Affiche toutes les variables globales et leurs valeurs actuelles",
  usage: "vars",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    const config = getSelfConfig();
    const lines = Object.entries(config).map(([key, value]) => `${key} = ${typeof value === "object" ? JSON.stringify(value).slice(0, 160) : value}`);
    return message.channel.send(`> **Variables**\n> ${lines.join("\n> ")}`);
  },
};
