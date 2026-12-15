import { parseDateInput } from "./tsgen.js";

function breakdown(ms) {
  const abs = Math.abs(ms);
  const days = Math.floor(abs / 86400000);
  const hours = Math.floor((abs % 86400000) / 3600000);
  const minutes = Math.floor((abs % 3600000) / 60000);
  const seconds = Math.floor((abs % 60000) / 1000);
  return { days, hours, minutes, seconds };
}

export default {
  name: "datediff",
  description: "Différence entre deux dates",
  aliases: ["diffdate", "datesdiff"],
  usage: "datediff <date1> | <date2>",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const raw = args.join(" ").trim();
    if (!raw) {
      return message.channel.send(
        `> ❌ Usage : \`${client.prefix}datediff 01/01/2020 | 25/12/2026\` (2e date facultative = maintenant)`
      );
    }

    const [first, second] = raw.split("|").map(s => s.trim());
    const a = parseDateInput(first);
    const b = parseDateInput(second || "") ?? Date.now();

    if (a === null || !Number.isFinite(a)) {
      return message.channel.send(`> ❌ Date 1 non reconnue : \`${first}\`.`);
    }
    if (second && (b === null || !Number.isFinite(b))) {
      return message.channel.send(`> ❌ Date 2 non reconnue : \`${second}\`.`);
    }

    const signed = b - a;
    const { days, hours, minutes, seconds } = breakdown(signed);
    const totalHours = Math.floor(Math.abs(signed) / 3600000);
    const totalMinutes = Math.floor(Math.abs(signed) / 60000);

    await message.channel.send(
      `> ⏳ **${new Date(a).toLocaleDateString("fr-FR")} → ${new Date(b).toLocaleDateString("fr-FR")}**\n` +
        `> ${days} j ${hours} h ${minutes} min ${seconds} s (${signed < 0 ? "avant" : "après"})\n` +
        `> Total : ${totalHours} heures • ${totalMinutes} minutes • ${Math.abs(days / 30.44).toFixed(1)} mois • ${Math.abs(days / 365.25).toFixed(2)} an(s)`
    );
  },
};
