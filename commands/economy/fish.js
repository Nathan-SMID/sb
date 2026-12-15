import { getUser, saveEconomy, formatMoney } from "../../utils/EconomyStore.js";
import { formatTime } from "../../utils/functions.js";

const COOLDOWN = 30 * 60 * 1000;

const CATCHES = [
  { name: "Truite", value: 40 },
  { name: "Carpe", value: 55 },
  { name: "Brochet", value: 80 },
  { name: "Saumon", value: 120 },
  { name: "Anguille", value: 30 },
  { name: "Botte", value: 5 },
  { name: "Vieille chaussure", value: 2 },
  { name: "Coffre rouillé", value: 300 },
];

export default {
  name: "fish",
  description: "Va pêcher pour gagner de l'argent",
  aliases: ["peche", "pecher"],
  usage: "fish",
  category: "economy",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    const u = getUser(message.author.id);
    const now = Date.now();
    const last = u.lastFish || 0;

    if (now - last < COOLDOWN) {
      return message.channel.send(`> 🎣 L'eau se calme… retente dans **${formatTime(COOLDOWN - (now - last))}**.`);
    }

    // Plus le niveau est haut, meilleures sont les prises
    const roll = Math.random() * (1 + u.level / 40);
    const pool = roll > 1.35 ? CATCHES.slice(3, 4).concat(CATCHES.slice(7))
      : roll > 1.1 ? CATCHES.slice(2, 4)
      : roll > 0.6 ? CATCHES.slice(0, 3)
      : CATCHES.slice(4);

    const caught = pool[Math.floor(Math.random() * pool.length)];
    const gain = caught.value + Math.floor(Math.random() * 10);

    u.balance += gain;
    u.lastFish = now;
    saveEconomy();

    await message.channel.send(
      `> 🎣 **Prise : ${caught.name}**\n> +**${formatMoney(gain)}**\n> Portefeuille : **${formatMoney(u.balance)}**`
    );
  },
};
