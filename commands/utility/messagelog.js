import { readMessageLog } from "../../utils/MessageLogStore.js";

const fmt = (ts) => new Date(ts).toLocaleString("fr-FR");

export default {
  name: "messagelog",
  description: "Consulte le journal local des messages supprimés et édités",
  aliases: ["msgsave", "logsave"],
  usage: "messagelog [delete | edit] [nombre]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const events = readMessageLog();

    if (!events.length) {
      return message.channel.send("> 📝 Journal vide. Les suppressions et éditions seront enregistrées ici.");
    }

    const type = ["delete", "edit"].includes((args[0] || "").toLowerCase())
      ? args[0].toLowerCase()
      : null;
    const limit = Math.min(Math.max(parseInt(args[type ? 1 : 0], 10) || 15, 1), 30);

    const filtered = (type ? events.filter((e) => e.type === type) : events).slice(0, limit);
    if (!filtered.length) return message.channel.send("> 📭 Aucune entrée pour ce type.");

    const lines = filtered.map((e) => {
      const when = fmt(e.at);
      if (e.type === "edit") {
        return `> ✏️ **${e.authorTag}** • ${when}\n>   avant : ${String(e.before || "").replace(/\s+/g, " ").slice(0, 70)}\n>   après : ${String(e.after || "").replace(/\s+/g, " ").slice(0, 70)}`;
      }
      return `> 🗑️ **${e.authorTag}** • ${when}\n>   ${String(e.content || "").replace(/\s+/g, " ").slice(0, 90) || "*média*"}`;
    });

    await message.channel.send(
      `> 📝 **Journal des messages** — ${filtered.length}/${events.length} entrée(s)\n${lines.join("\n")}`.slice(0, 1900)
    );
  },
};
