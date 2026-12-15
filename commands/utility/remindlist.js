import { listReminders, formatDelay } from "../../utils/ReminderStore.js";

export default {
  name: "remindlist",
  description: "Affiche tous les rappels en attente du serveur ou d'un membre",
  aliases: ["reminderslist", "allreminders"],
  usage: "remindlist [@membre | all] [nombre]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    const target = message.mentions?.users?.first();
    const id = target?.id || args.find((a) => /^\d{15,25}$/.test(a));
    const all = (args[0] || "").toLowerCase() === "all" || id;
    const list = listReminders(all ? id || null : message.author.id);
    const limit = Math.min(Math.max(parseInt(args[args.length - 1], 10) || 20, 1), 30);

    if (!list.length) {
      return message.channel.send(`> 📭 Aucun rappel ${id ? "pour ce membre" : "en attente"}.`);
    }

    const lines = list.slice(0, limit).map((r) => {
      const when = formatDelay(r.dueAt - Date.now());
      const who = all ? ` <@${r.userId}>` : "";
      return `> **#${r.id}**${who} — ${when} • ${new Date(r.dueAt).toLocaleString("fr-FR")}\n> « ${String(r.text).slice(0, 100)} »`;
    });

    await message.channel.send(
      `> ⏰ **Rappels** (${list.length})\n${lines.join("\n")}`.slice(0, 1900)
    );
  },
};
