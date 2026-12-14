import { formatTime, parseTime, log } from "../../utils/functions.js";

export default {
  name: "countdown",
  description: "Compte à rebours jusqu'à une date ou une durée",
  aliases: ["until", "countdownto"],
  usage: "countdown <date|durée>  (ex: 2026-12-31 | 2d | 3h30m)",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    try {
      if (!args.length) {
        return message.channel.send(
          `> ❌ **Usage :** \`${client.prefix}countdown 2026-12-31\` ou \`${client.prefix}countdown 2d\``
        );
      }

      const input = args.join(" ");
      let target;

      // Durée relative : 30s, 5m, 2h, 1d (cumulable : 1d12h)
      if (/^\d+[smhd]/.test(input)) {
        const total = input.match(/\d+[smhd]/g).reduce((acc, part) => acc + (parseTime(part) || 0), 0);
        if (!total) return message.channel.send("> ❌ Durée invalide.");
        target = new Date(Date.now() + total);
      } else {
        target = new Date(input);
      }

      if (isNaN(target.getTime())) {
        return message.channel.send("> ❌ Date ou durée invalide.");
      }

      const diff = target.getTime() - Date.now();
      if (diff <= 0) {
        return message.channel.send(`> ✅ **${target.toLocaleString()}** est déjà passé.`);
      }

      await message.channel.send(
        `> ⏳ **Compte à rebours**\n` +
          `> Cible : ${target.toLocaleString()}\n` +
          `> Reste : **${formatTime(diff)}**`
      );
    } catch (error) {
      log(`Error in countdown command: ${error.message}`, "error");
      await message.channel.send("> ❌ Erreur lors du compte à rebours.");
    }
  },
};
