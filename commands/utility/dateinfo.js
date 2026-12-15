import { parseDateInput } from "./tsgen.js";

const DAYS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

export default {
  name: "dateinfo",
  description: "Infos complètes sur une date",
  aliases: ["infodate", "dateanalyse"],
  usage: "dateinfo [date]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const input = args.join(" ").trim();
    const ms = input ? parseDateInput(input) : Date.now();

    if (ms === null || !Number.isFinite(ms)) {
      return message.channel.send("> ❌ Date non reconnue. Exemple : `dateinfo 25/12/2026`.");
    }

    const d = new Date(ms);
    const start = new Date(d.getFullYear(), 0, 1);
    const dayOfYear = Math.floor((d - start) / 86400000) + 1;

    const jan4 = new Date(d.getFullYear(), 0, 4);
    const week = Math.floor(((d - jan4) / 86400000 + jan4.getDay() + 6) / 7) + 1;

    const leap = (d.getFullYear() % 4 === 0 && d.getFullYear() % 100 !== 0) || d.getFullYear() % 400 === 0;
    const daysInMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();

    const diffDays = Math.round((Date.now() - ms) / 86400000);
    const relative = diffDays === 0 ? "aujourd'hui" : diffDays > 0 ? `il y a ${diffDays} jour(s)` : `dans ${-diffDays} jour(s)`;

    await message.channel.send(
      `> 📅 **${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}**\n` +
        `> ${relative} • <t:${Math.floor(ms / 1000)}:R>\n` +
        `> Semaine ISO : ${week} • Jour de l'année : ${dayOfYear}\n` +
        `> Mois : ${daysInMonth} jours • Année ${leap ? "bissextile" : "commune"}\n` +
        `> Epoch : \`${Math.floor(ms / 1000)}\` • UTC : ${d.toISOString().slice(0, 19).replace("T", " ")}`
    );
  },
};
