import { listReminders, formatDelay } from "../../utils/ReminderStore.js";

export default {
  name: "reminders",
  description: "Liste tes rappels en attente",
  aliases: ["listreminders", "mesrappels"],
  usage: "reminders",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message) {
    const list = listReminders(message.author.id);

    if (!list.length) {
      return message.channel.send(`> 📭 Aucun rappel en attente. \`${client.prefix}remind 10m texte\` pour en créer un.`);
    }

    const lines = list.slice(0, 20).map(r =>
      `**#${r.id}** — dans ${formatDelay(r.dueAt - Date.now())} • ${new Date(r.dueAt).toLocaleString()}\n> « ${r.text.slice(0, 120)} »`
    );

    await message.channel.send(
      `> ⏰ **Tes rappels (${list.length})**\n\n${lines.join("\n\n")}`.slice(0, 1900)
    );
  },
};
