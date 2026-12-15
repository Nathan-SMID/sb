import { listRecent, clearRecent } from "../../utils/GhostPing.js";

const fmt = (ts) => new Date(ts).toLocaleTimeString("fr-FR");

export default {
  name: "ghostpings",
  description: "Affiche les mentions supprimées détectées récemment",
  aliases: ["ghostping", "ghostlog", "ghostcheck"],
  usage: "ghostpings [clear]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    if (args[0]?.toLowerCase() === "clear") {
      const total = clearRecent();
      return message.channel.send(`> 🧹 **${total}** mention(s) supprimée(s) oubliée(s).`);
    }

    const entries = listRecent();
    if (!entries.length) {
      return message.channel.send("> 👻 Aucune mention supprimée détectée (fenêtre de 60 s).");
    }

    const lines = entries.slice(0, 12).map((e) => {
      const who = e.mentions.join(", ") || "?";
      const text = e.content.replace(/\s+/g, " ").slice(0, 70);
      return `> **${fmt(e.timestamp)}** ${e.authorTag} → **${who}** — ${text}`;
    });

    await message.channel.send(
      `> 👻 **Ghost pings récents** (${entries.length})\n${lines.join("\n")}`.slice(0, 1900)
    );
  },
};
