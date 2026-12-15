import { parseDateInput } from "./tsgen.js";

export default {
  name: "agecalc",
  description: "Âge exact à partir d'une date de naissance",
  aliases: ["agediff", "calculage"],
  usage: "agecalc <date de naissance>",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const input = args.join(" ").trim();
    if (!input) {
      return message.channel.send(`> ❌ Usage : \`${client.prefix}agecalc 14/03/1999\``);
    }

    const birth = parseDateInput(input);
    if (birth === null || !Number.isFinite(birth)) {
      return message.channel.send("> ❌ Date non reconnue. Exemple : `14/03/1999`.");
    }

    const now = Date.now();
    if (birth > now) {
      return message.channel.send("> ⚠️ Cette date est dans le futur.");
    }

    const b = new Date(birth);
    const n = new Date(now);

    let years = n.getFullYear() - b.getFullYear();
    let months = n.getMonth() - b.getMonth();
    let days = n.getDate() - b.getDate();

    if (days < 0) {
      months--;
      days += new Date(n.getFullYear(), n.getMonth(), 0).getDate();
    }
    if (months < 0) {
      years--;
      months += 12;
    }

    const totalDays = Math.floor((now - birth) / 86400000);
    const nextBirthday = new Date(n.getFullYear(), b.getMonth(), b.getDate());
    if (nextBirthday < new Date(n.getFullYear(), n.getMonth(), n.getDate())) {
      nextBirthday.setFullYear(n.getFullYear() + 1);
    }
    const untilBirthday = Math.ceil((nextBirthday - now) / 86400000);

    await message.channel.send(
      `> 🎂 **${years} an(s), ${months} mois et ${days} jour(s)**\n` +
        `> Né(e) le ${b.toLocaleDateString("fr-FR")} — ${totalDays} jours vécus\n` +
        `> Prochain anniversaire : ${nextBirthday.toLocaleDateString("fr-FR")} (dans ${untilBirthday} jour(s))\n` +
        `> <t:${Math.floor(nextBirthday.getTime() / 1000)}:R>`
    );
  },
};
