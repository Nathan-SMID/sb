export default {
  name: "calcul",
  description: "Effectuer des calculs de base (addition, soustraction, multiplication, division, carré, et résoudre des inconnues simples)",
  usage: "calcul <expression>",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const input = args.join(" ").replace(/\s+/g, "").trim();
    if (!input) return message.channel.send("> Usage: `calcul 12*(3+4)` ou `calcul 2x+3=11`");

    const equation = /^([+-]?\d*)x([+-]\d+)=([+-]?\d+)$/i.exec(input);
    if (equation) {
      const coefficient = equation[1] === "" || equation[1] === "+" ? 1 : equation[1] === "-" ? -1 : Number(equation[1]);
      const constant = Number(equation[2]);
      const total = Number(equation[3]);
      if (!coefficient) return message.channel.send("> Coefficient nul.");
      const x = (total - constant) / coefficient;
      return message.channel.send(`> x = \`${Number.isInteger(x) ? x : x.toFixed(4)}\``);
    }
    if (/^√\d+(?:\.\d+)?$/.test(input)) return message.channel.send(`> √${input.slice(1)} = \`${Math.sqrt(Number(input.slice(1))).toFixed(6)}\``);
    if (/^\d+(?:\.\d+)?\^2$/.test(input)) {
      const base = Number(input.slice(0, -2));
      return message.channel.send(`> ${base}² = \`${base * base}\``);
    }
    if (!/^[0-9+\-*/().^%\s]+$/.test(input)) return message.channel.send("> Expression invalide.");
    try {
      const safe = input.replace(/\^/g, "**");
      const result = Function(`"use strict"; return (${safe});`)();
      if (!Number.isFinite(result)) return message.channel.send("> Résultat invalide.");
      return message.channel.send(`> = \`${Number.isInteger(result) ? result : Number(result.toFixed(8))}\``);
    } catch (e) {
      return message.channel.send("> ❌ Expression invalide.");
    }
  },
};
