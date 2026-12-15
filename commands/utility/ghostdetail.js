import { readGhost, countGhost, clearGhost } from "../../utils/GhostDetailStore.js";

const fmt = (ts) => new Date(ts).toLocaleString("fr-FR");

export default {
  name: "ghostdetail",
  description: "Consulte l'historique persistant des mentions supprimées",
  aliases: ["ghostinfo", "ghosthistory"],
  usage: "ghostdetail [clear] [nombre]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    if (args[0]?.toLowerCase() === "clear") {
      const total = countGhost();
      clearGhost();
      return message.channel.send(`> 🧹 **${total}** entrée(s) effacée(s).`);
    }

    const limit = Math.min(Math.max(parseInt(args[0], 10) || 15, 1), 30);
    const entries = readGhost(limit);
    const total = countGhost();

    if (!entries.length) {
      return message.channel.send("> 👻 Aucune mention supprimée enregistrée.");
    }

    const lines = entries.map((e) => {
      const mentions = (e.mentions || []).join(", ") || "?";
      const text = String(e.content || "").replace(/\s+/g, " ").slice(0, 70);
      return `> **${fmt(e.at)}** — ${e.authorTag} → ${mentions} • ${text}`;
    });

    await message.channel.send(
      `> 👻 **Historique ghost ping** (${entries.length}/${total})\n${lines.join("\n")}`.slice(0, 1900)
    );
  },
};
