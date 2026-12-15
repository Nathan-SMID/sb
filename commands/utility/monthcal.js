import { parseDateInput } from "./tsgen.js";

const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

export default {
  name: "monthcal",
  description: "Affiche le calendrier d'un mois",
  aliases: ["calendrier", "cal"],
  usage: "monthcal [mois] [année]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    let month;
    let year;

    const raw = args.join(" ").trim();
    const parsed = raw ? parseDateInput(raw) : Date.now();

    if (parsed !== null && Number.isFinite(parsed)) {
      const d = new Date(parsed);
      month = d.getMonth();
      year = d.getFullYear();
    } else {
      month = parseInt(args[0], 10) - 1;
      year = parseInt(args[1], 10);
      if (isNaN(month) || month < 0 || month > 11) month = new Date().getMonth();
      if (isNaN(year) || year < 1970 || year > 2999) year = new Date().getFullYear();
    }

    const first = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const offset = (first.getDay() + 6) % 7; // lundi = 0

    const cells = Array(offset).fill("  ");
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(String(day).padStart(2, " "));
    }
    while (cells.length % 7 !== 0) cells.push("  ");

    const rows = ["Lu Ma Me Je Ve Sa Di"];
    for (let i = 0; i < cells.length; i += 7) {
      rows.push(cells.slice(i, i + 7).join(" "));
    }

    const today = new Date();
    const isCurrent = today.getFullYear() === year && today.getMonth() === month;

    await message.channel.send(
      `> 📅 **${MONTHS[month]} ${year}**${isCurrent ? ` — aujourd'hui : ${today.getDate()}` : ""}\n` +
        "```\n" + rows.join("\n") + "\n```"
    );
  },
};
