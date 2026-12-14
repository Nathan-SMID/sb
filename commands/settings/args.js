import { getSelfConfig } from "../../utils/SelfKit.js";

export default {
  name: "args",
  description: "Affiche toutes les variables globales et leurs valeurs actuelles",
  usage: "args",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    const config = getSelfConfig();
    const lines = Object.entries(config).flatMap(([key, value]) => {
      if (key === "flags") return Object.entries(value).map(([flag, enabled]) => `flags.${flag} = ${enabled}`);
      if (key === "aliases" || key === "customcmds") return [`${key} = ${Object.keys(value || {}).length}`];
      return [`${key} = ${value}`];
    });
    return message.channel.send(`> **Variables globales**\n> ${lines.join("\n> ")}`);
  },
};
