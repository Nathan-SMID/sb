import { loadStore } from "../../utils/SelfKit.js";

export default {
  name: "langstats",
  description: "Affiche les statistiques des langues configurées",
  usage: "langstats",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message) {
    const data = loadStore("langstats.json", { languages: {} });
    const entries = Object.entries(data.languages || {});
    if (!entries.length) return message.channel.send("> Aucune langue configurée.");
    return message.channel.send(`> ${entries.map(([lang, count]) => `\`${lang}\` — ${count}`).join("\n")}`);
  },
};
