import { cancelReminder, listReminders } from "../../utils/ReminderStore.js";

export default {
  name: "remindcancel",
  description: "Annule un rappel en attente",
  aliases: ["delreminder", "annulerappel"],
  usage: "remindcancel <id|all>",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const arg = (args[0] || "").toLowerCase();
    if (!arg) {
      const list = listReminders(message.author.id);
      const ids = list.map(r => `#${r.id}`).join(", ") || "aucun";
      return message.channel.send(
        `> ❌ Usage : \`${client.prefix}remindcancel <id>\`\n> Tes rappels : ${ids}`
      );
    }

    if (arg === "all") {
      const list = listReminders(message.author.id);
      if (!list.length) return message.channel.send("> 📭 Aucun rappel à annuler.");
      for (const r of list) cancelReminder(message.author.id, r.id);
      return message.channel.send(`> 🗑️ **${list.length}** rappel(s) annulé(s).`);
    }

    const id = parseInt(arg.replace("#", ""), 10);
    if (isNaN(id)) return message.channel.send("> ❌ ID invalide.");

    const removed = cancelReminder(message.author.id, id);
    if (!removed) return message.channel.send(`> ❌ Aucun rappel #${id} à toi.`);

    await message.channel.send(`> 🗑️ Rappel **#${id}** annulé. (« ${removed.text.slice(0, 80)} »)`);
  },
};
