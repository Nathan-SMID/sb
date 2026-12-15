import { parseDateInput } from "./tsgen.js";

const DAYS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

export default {
  name: "dayofweek",
  description: "Trouve le jour de la semaine d'une date, ou la prochaine occurrence d'un jour",
  aliases: ["joursemaine", "dayname"],
  usage: "dayofweek <date>  |  dayofweek <lundi..dimanche>",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const input = args.join(" ").trim().toLowerCase();
    if (!input) return message.channel.send(`> ❌ Usage : \`${client.prefix}dayofweek 25/12/2026\` ou \`${client.prefix}dayofweek vendredi\``);

    const wanted = DAYS.findIndex(d => d === input || d.startsWith(input));
    if (wanted !== -1 && !/\d/.test(input)) {
      const now = new Date();
      const delta = (wanted - now.getDay() + 7) % 7 || 7;
      const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + delta);
      const after = new Date(now.getFullYear(), now.getMonth(), now.getDate() + delta + 7);
      return message.channel.send(
        `> 📅 Prochain **${DAYS[wanted]}** : ${next.toLocaleDateString("fr-FR")} <t:${Math.floor(next.getTime() / 1000)}:R>\n` +
          `> Ensuite : ${after.toLocaleDateString("fr-FR")}`
      );
    }

    const ms = parseDateInput(input);
    if (ms === null || !Number.isFinite(ms)) {
      return message.channel.send("> ❌ Date non reconnue. Exemple : `dayofweek 01/01/2030`.");
    }

    const d = new Date(ms);
    const weekend = d.getDay() === 0 || d.getDay() === 6;
    await message.channel.send(
      `> 📅 **${d.toLocaleDateString("fr-FR")}** tombe un **${DAYS[d.getDay()]}** ${weekend ? "(week-end)" : "(semaine)"}.`
    );
  },
};
