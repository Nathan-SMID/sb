import { getUser, saveEconomy, formatMoney } from "../../utils/EconomyStore.js";

const games = new Map();

function draw() {
  const rank = Math.floor(Math.random() * 13) + 1;
  return Math.min(rank, 10); // 10, J, Q, K valent 10 ; As = 1 (simplifié à 1/10)
}

function total(hand) {
  let sum = hand.reduce((a, b) => a + b, 0);
  return sum;
}

function handStr(hand) {
  return hand.join(" + ") + ` = ${total(hand)}`;
}

export default {
  name: "blackjack",
  description: "Joue au blackjack contre le croupier",
  aliases: ["bj", "21"],
  usage: "blackjack [mise] | blackjack hit | blackjack stand",
  category: "fun",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const key = message.channel.id;
    const g = games.get(key);
    const sub = (args[0] || "").toLowerCase();

    if (sub === "hit" || sub === "tirer") {
      if (!g) return message.channel.send("> ❌ Aucune partie. Lance `blackjack <mise>`.");
      g.player.push(draw());
      if (total(g.player) > 21) {
        games.delete(key);
        return message.channel.send(`> 💥 **Bust !** ${handStr(g.player)} — tu perds.`);
      }
      return message.channel.send(`> 🃏 Ta main : ${handStr(g.player)}\n> \`hit\` pour une carte, \`stand\` pour rester.`);
    }

    if (sub === "stand" || sub === "rester") {
      if (!g) return message.channel.send("> ❌ Aucune partie.");
      games.delete(key);
      while (total(g.dealer) < 17) g.dealer.push(draw());
      const p = total(g.player);
      const d = total(g.dealer);
      let result;
      if (d > 21 || p > d) { result = `🎉 **Tu gagnes** +${formatMoney(g.bet)}`; g.user.balance += g.bet * 2; }
      else if (p === d) { result = `🤝 **Égalité** (mise remboursée)`; g.user.balance += g.bet; }
      else { result = `💸 **Le croupier gagne** -${formatMoney(g.bet)}`; }
      saveEconomy();
      return message.channel.send(
        `> Toi : ${handStr(g.player)}\n> Croupier : ${handStr(g.dealer)}\n> ${result}\n> Portefeuille : ${formatMoney(g.user.balance)}`
      );
    }

    // Nouvelle partie
    const bet = Math.max(0, parseInt(args[0], 10) || 0);
    const user = getUser(message.author.id);
    if (bet > 0 && user.balance < bet) {
      return message.channel.send(`> ❌ Fonds insuffisants (${formatMoney(user.balance)}).`);
    }
    if (bet > 0) user.balance -= bet;

    const g2 = {
      player: [draw(), draw()],
      dealer: [draw(), draw()],
      bet,
      user,
    };

    if (total(g2.player) === 21) {
      g2.user.balance += bet * 2;
      saveEconomy();
      return message.channel.send(`> 🃏 **Blackjack !** ${handStr(g2.player)} — tu gagnes ${formatMoney(bet)}.`);
    }

    games.set(key, g2);
    await message.channel.send(
      `> 🃏 **Blackjack** (mise ${formatMoney(bet)})\n` +
        `> Ta main : ${handStr(g2.player)}\n` +
        `> Croupier : ${g2.dealer[0]} + ?\n` +
        `> \`blackjack hit\` ou \`blackjack stand\``
    );
  },
};
