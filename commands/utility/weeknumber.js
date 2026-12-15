import { parseDateInput } from "./tsgen.js";

const DAYS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

export default {
  name: "weeknumber",
  description: "Numéro de semaine ISO, jour de l'année et trimestre",
  aliases: ["semaine", "isoweek"],
  usage: "weeknumber [date]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const input = args.join(" ").trim();
    const ms = input ? parseDateInput(input) : Date.now();

    if (ms === null || !Number.isFinite(ms)) {
      return message.channel.send("> ❌ Date non reconnue. Exemple : `weeknumber 25/12/2026`.");
    }

    const d = new Date(ms);
    const target = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const dayNum = target.getUTCDay() || 7;
    target.setUTCDate(target.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
    const week = Math.ceil(((target - yearStart) / 86400000 + 1) / 7);

    const jan1 = new Date(d.getFullYear(), 0, 1);
    const dayOfYear = Math.floor((d - jan1) / 86400000) + 1;
    const quarter = Math.floor(d.getMonth() / 3) + 1;
    const weekStart = new Date(d);
    weekStart.setDate(d.getDate() - ((d.getDay() + 6) % 7));

    await message.channel.send(
      `> 📆 **${d.toLocaleDateString("fr-FR")}** — ${DAYS[d.getDay()]}\n` +
        `> Semaine ISO : **${week}** (année ISO ${target.getUTCFullYear()})\n` +
        `> Jour de l'année : ${dayOfYear} • Trimestre : T${quarter}\n` +
        `> Début de semaine : ${weekStart.toLocaleDateString("fr-FR")}`
    );
  },
};
