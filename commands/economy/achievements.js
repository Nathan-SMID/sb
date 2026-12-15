import { getUser, saveEconomy, formatMoney } from "../../utils/EconomyStore.js";

const LIST = [
  { id: "first1k", label: "Premier millier", reward: 100, test: u => u.balance + u.bank >= 1000 },
  { id: "savings", label: "Épargnant", reward: 150, test: u => u.bank >= 1000 },
  { id: "level10", label: "Niveau 10", reward: 300, test: u => u.level >= 10 },
  { id: "level25", label: "Niveau 25", reward: 800, test: u => u.level >= 25 },
  { id: "rep5", label: "Bien vu", reward: 250, test: u => u.rep >= 5 },
  { id: "shopper", label: "Client fidèle", reward: 200, test: u => Object.values(u.inventory || {}).reduce((a, b) => a + b, 0) >= 3 },
  { id: "prestige1", label: "Renaissance", reward: 1000, test: u => (u.prestige || 0) >= 1 },
  { id: "rich10k", label: "Petite fortune", reward: 400, test: u => u.balance + u.bank >= 10000 },
  { id: "rich50k", label: "Gros compte", reward: 1500, test: u => u.balance + u.bank >= 50000 },
];

export default {
  name: "achievements",
  description: "Succès économiques et récompenses",
  aliases: ["succes", "trophees"],
  usage: "achievements [claim]",
  category: "economy",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const u = getUser(message.author.id);
    if (!Array.isArray(u.achievements)) u.achievements = [];

    const action = (args[0] || "").toLowerCase();

    if (action === "claim") {
      const fresh = LIST.filter(a => a.test(u) && !u.achievements.includes(a.id));
      if (!fresh.length) return message.channel.send("> ℹ️ Aucun nouveau succès à réclamer.");

      const total = fresh.reduce((sum, a) => sum + a.reward, 0);
      for (const a of fresh) u.achievements.push(a.id);
      u.balance += total;
      saveEconomy();

      return message.channel.send(
        `> 🏅 **${fresh.length} succès débloqué(s)** : ${fresh.map(a => a.label).join(", ")}\n` +
          `> +**${formatMoney(total)}**\n> Portefeuille : **${formatMoney(u.balance)}**`
      );
    }

    const lines = LIST.map(a => {
      const unlocked = u.achievements.includes(a.id);
      const ready = !unlocked && a.test(u);
      return `> ${unlocked ? "🏅" : ready ? "🎁" : "🔒"} ${a.label} — ${formatMoney(a.reward)}`;
    });

    await message.channel.send(
      `> 🏆 **Succès** (${u.achievements.length}/${LIST.length})\n${lines.join("\n")}\n` +
        `> \`${client.prefix}achievements claim\` pour encaisser.\n` +
        `> Prestige : ${u.prestige || 0} • Niveau : ${u.level} • Banque : ${formatMoney(u.bank)}`
    );
  },
};
