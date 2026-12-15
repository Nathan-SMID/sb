import { getUser, saveEconomy, formatMoney } from "../../utils/EconomyStore.js";

const MAX_BET = 100000;

export default {
  name: "bet",
  description: "Parie sur un lancer de dé (gain x5)",
  aliases: ["paridice", "betdice"],
  usage: "bet <mise> <1-6>",
  category: "economy",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const u = getUser(message.author.id);
    const amount = parseInt(args[0], 10);
    const guess = parseInt(args[1], 10);

    if (isNaN(amount) || amount <= 0) {
      return message.channel.send(`> ❌ Usage : \`${client.prefix}bet 100 4\` (mise + chiffre 1-6).`);
    }
    if (amount > MAX_BET) return message.channel.send(`> ❌ Mise maximale : **${formatMoney(MAX_BET)}**.`);
    if (isNaN(guess) || guess < 1 || guess > 6) {
      return message.channel.send("> ❌ Choisis un chiffre entre 1 et 6.");
    }
    if (u.balance < amount) {
      return message.channel.send(`> ❌ Portefeuille insuffisant (**${formatMoney(u.balance)}**).`);
    }

    const roll = Math.floor(Math.random() * 6) + 1;

    if (roll === guess) {
      const win = amount * 5;
      u.balance += win;
      saveEconomy();
      return message.channel.send(
        `> 🎲 Dé : **${roll}** — pari gagné !\n> +**${formatMoney(win)}**\n> Portefeuille : **${formatMoney(u.balance)}**`
      );
    }

    u.balance -= amount;
    saveEconomy();

    await message.channel.send(
      `> 🎲 Dé : **${roll}** (tu avais misé ${guess})\n> -**${formatMoney(amount)}**\n> Portefeuille : **${formatMoney(u.balance)}**`
    );
  },
};
