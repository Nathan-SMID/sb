import { getUser, saveEconomy, formatMoney } from "../../utils/EconomyStore.js";
import { formatTime } from "../../utils/functions.js";

const COOLDOWN = 60 * 60 * 1000; // 1h

export default {
  name: "rob",
  description: "Tente de voler le portefeuille d'un membre",
  aliases: ["voler", "steal"],
  usage: "rob <@membre>",
  category: "economy",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    const target = message.mentions?.users?.first();
    if (!target) return message.channel.send(`> ❌ Mentionne une cible : \`${client.prefix}rob @membre\``);
    if (target.id === message.author.id) return message.channel.send("> ❌ Tu ne peux pas te voler.");

    const me = getUser(message.author.id);
    const now = Date.now();
    const diff = now - (me.lastRob || 0);
    if (diff < COOLDOWN) {
      return message.channel.send(`> 🕵️ Tu te fais discret. Réessaie dans **${formatTime(COOLDOWN - diff)}**.`);
    }

    const victim = getUser(target.id);
    if (victim.balance < 10) return message.channel.send(`> ❌ ${target.tag ?? target.username} n'a presque rien à voler.`);

    me.lastRob = now;
    const success = Math.random() < 0.5;

    if (success) {
      const amount = Math.min(victim.balance, Math.max(10, Math.floor(victim.balance * 0.25)), 500);
      victim.balance -= amount;
      me.balance += amount;
      saveEconomy();
      return message.channel.send(`> 🥷 **Vol réussi !** Tu prends **${formatMoney(amount)}** à ${target.tag ?? target.username}.`);
    }

    const fine = Math.min(me.balance, Math.max(10, Math.floor(me.balance * 0.1)));
    me.balance -= fine;
    victim.balance += fine;
    saveEconomy();
    await message.channel.send(`> 🚨 **Vol raté !** Tu paies **${formatMoney(fine)}** à ${target.tag ?? target.username}.`);
  },
};
