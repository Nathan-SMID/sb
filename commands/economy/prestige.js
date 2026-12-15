import { getUser, saveEconomy, formatMoney, xpForNext } from "../../utils/EconomyStore.js";

const REQUIRED_LEVEL = 25;

export default {
  name: "prestige",
  description: "Réinitialise ton niveau pour un bonus permanent",
  aliases: ["prestigee", "rebirth"],
  usage: "prestige",
  category: "economy",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const u = getUser(message.author.id);
    const prestige = u.prestige || 0;

    if (u.level < REQUIRED_LEVEL) {
      return message.channel.send(
        `> 🔒 Prestige disponible au niveau **${REQUIRED_LEVEL}** (tu es niveau **${u.level}**).`
      );
    }

    const confirm = (args[0] || "").toLowerCase();
    if (confirm !== "confirm" && confirm !== "oui") {
      return message.channel.send(
        `> ⚠️ Le prestige remet ton niveau et ton XP à zéro (argent conservé).\n` +
          `> Prestige actuel : **${prestige}** → **${prestige + 1}**\n` +
          `> Tape \`${client.prefix}prestige confirm\` pour valider.`
      );
    }

    const reward = 5000 * (prestige + 1);

    u.level = 0;
    u.xp = 0;
    u.prestige = prestige + 1;
    u.balance += reward;
    saveEconomy();

    await message.channel.send(
      `> 🌟 **Prestige ${u.prestige} !**\n` +
        `> Niveau remis à 0 (XP suivante : ${xpForNext(0)})\n` +
        `> Bonus reçu : **${formatMoney(reward)}**\n` +
        `> Portefeuille : **${formatMoney(u.balance)}**`
    );
  },
};
