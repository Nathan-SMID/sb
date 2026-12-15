import { getUser, saveEconomy, formatMoney } from "../../utils/EconomyStore.js";
import { formatTime } from "../../utils/functions.js";

const COOLDOWN = 15 * 60 * 1000;

const LINES = [
  "Un passant te file quelques pièces.",
  "Tu ramasses une pièce par terre.",
  "Un commerçant te donne sa monnaie oubliée.",
  "Quelqu'un te paie pour avoir porté son sac.",
  "Tu trouves un billet froissé dans ta poche.",
  "Un inconnu te remercie avec un pourboire.",
];

export default {
  name: "beg",
  description: "Mendie pour quelques pièces",
  aliases: ["mendier", "quete-pieces"],
  usage: "beg",
  category: "economy",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    const u = getUser(message.author.id);
    const now = Date.now();
    const last = u.lastBeg || 0;

    if (now - last < COOLDOWN) {
      return message.channel.send(`> 🥺 Personne ne te répondra avant **${formatTime(COOLDOWN - (now - last))}**.`);
    }

    u.lastBeg = now;

    if (Math.random() < 0.2) {
      saveEconomy();
      return message.channel.send("> 🥺 Personne ne te remarque cette fois.");
    }

    const gain = 10 + Math.floor(Math.random() * 31) + Math.floor(u.level / 3);
    u.balance += gain;
    saveEconomy();

    const line = LINES[Math.floor(Math.random() * LINES.length)];

    await message.channel.send(
      `> 🥺 ${line}\n> +**${formatMoney(gain)}**\n> Portefeuille : **${formatMoney(u.balance)}**`
    );
  },
};
