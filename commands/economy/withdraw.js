import { getUser, saveEconomy, formatMoney } from "../../utils/EconomyStore.js";

export default {
  name: "withdraw",
  description: "Retire de l'argent de la banque",
  aliases: ["with", "retirer"],
  usage: "withdraw <montant|all>",
  category: "economy",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const u = getUser(message.author.id);
    const arg = (args[0] || "").toLowerCase();

    let amount = arg === "all" ? u.bank : parseInt(arg, 10);
    if (isNaN(amount) || amount <= 0) {
      return message.channel.send(`> ❌ Usage : \`${client.prefix}withdraw <montant|all>\``);
    }
    if (amount > u.bank) {
      return message.channel.send(`> ❌ Tu n'as que **${formatMoney(u.bank)}** en banque.`);
    }

    u.bank -= amount;
    u.balance += amount;
    saveEconomy();
    await message.channel.send(`> ✅ Retiré **${formatMoney(amount)}**. (Portefeuille : ${formatMoney(u.balance)})`);
  },
};
