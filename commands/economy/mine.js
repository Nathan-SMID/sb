import { getUser, saveEconomy, formatMoney, addItem, SHOP } from "../../utils/EconomyStore.js";
import { formatTime } from "../../utils/functions.js";

const COOLDOWN = 45 * 60 * 1000;

const FINDS = [
  { name: "Charbon", value: 15 },
  { name: "Fer", value: 45 },
  { name: "Cuivre", value: 35 },
  { name: "Argent", value: 90 },
  { name: "Or", value: 160 },
  { name: "Cristal", value: 280 },
  { name: "Rien", value: 0 },
];

export default {
  name: "mine",
  description: "Mine des minerais pour gagner de l'argent",
  aliases: ["miner", "minecraft"],
  usage: "mine",
  category: "economy",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    const u = getUser(message.author.id);
    const now = Date.now();
    const last = u.lastMine || 0;

    if (now - last < COOLDOWN) {
      return message.channel.send(`> ⛏️ Ta pioche refroidit… retente dans **${formatTime(COOLDOWN - (now - last))}**.`);
    }

    const bonus = Math.min(u.level / 100, 0.35);
    const roll = Math.random() + bonus;
    const find = roll > 1.2 ? FINDS[5]
      : roll > 1.0 ? FINDS[4]
      : roll > 0.85 ? FINDS[3]
      : roll > 0.65 ? FINDS[2]
      : roll > 0.4 ? FINDS[1]
      : roll > 0.15 ? FINDS[0]
      : FINDS[6];

    u.lastMine = now;

    if (find.value <= 0) {
      saveEconomy();
      return message.channel.send("> ⛏️ Tu n'as trouvé que de la poussière… rien cette fois.");
    }

    u.balance += find.value;

    let extra = "";
    if (Math.random() < 0.08) {
      const item = SHOP.diamant ? "diamant" : Object.keys(SHOP)[0];
      addItem(message.author.id, item, 1);
      extra = `\n> 💎 Objet trouvé : **${SHOP[item]?.name || item}**`;
    }

    saveEconomy();

    await message.channel.send(
      `> ⛏️ **Minerai : ${find.name}**\n> +**${formatMoney(find.value)}**${extra}\n> Portefeuille : **${formatMoney(u.balance)}**`
    );
  },
};
