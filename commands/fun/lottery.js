import { getUser, saveEconomy, formatMoney } from "../../utils/EconomyStore.js";

export default {
  name: "lottery",
  description: "Achète un ticket de loterie (gros gain rare)",
  aliases: ["loto", "lotto"],
  usage: "lottery <mise>",
  category: "fun",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const bet = parseInt(args[0], 10);
    if (isNaN(bet) || bet <= 0) {
      return message.channel.send(`> ❌ Usage : \`${client.prefix}lottery <mise>\` (ex: 100)`);
    }

    const u = getUser(message.author.id);
    if (u.balance < bet) {
      return message.channel.send(`> ❌ Fonds insuffisants (${formatMoney(u.balance)}).`);
    }

    u.balance -= bet;
    const roll = Math.random();
    let payout = 0;
    let tier = "perdu";

    if (roll < 0.01) { payout = bet * 50; tier = "JACKPOT ×50"; }
    else if (roll < 0.05) { payout = bet * 10; tier = "×10"; }
    else if (roll < 0.15) { payout = bet * 3; tier = "×3"; }
    else if (roll < 0.35) { payout = bet * 2; tier = "×2"; }

    u.balance += payout;
    saveEconomy();

    await message.channel.send(
      payout > 0
        ? `> 🎰 **Loterie** — ${tier} !\n> Tu gagnes **${formatMoney(payout)}** (mise ${formatMoney(bet)}).\n> Portefeuille : **${formatMoney(u.balance)}**`
        : `> 🎰 **Loterie** — perdu !\n> Mise **${formatMoney(bet)}** perdue.\n> Portefeuille : **${formatMoney(u.balance)}**`
    );
  },
};
