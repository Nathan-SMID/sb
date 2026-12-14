import { getUser, saveEconomy, formatMoney } from "../../utils/EconomyStore.js";

export default {
  name: "deposit",
  description: "Dépose de l'argent en banque",
  aliases: ["dep", "deposer"],
  usage: "deposit <montant|all>",
  category: "economy",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const u = getUser(message.author.id);
    const arg = (args[0] || "").toLowerCase();

    let amount = arg === "all" ? u.balance : parseInt(arg, 10);
    if (isNaN(amount) || amount <= 0) {
      return message.channel.send(`> ❌ Usage : \`${client.prefix}deposit <montant|all>\``);
    }
    if (amount > u.balance) {
      return message.channel.send(`> ❌ Tu n'as que **${formatMoney(u.balance)}** en portefeuille.`);
    }

    u.balance -= amount;
    u.bank += amount;
    saveEconomy();
    await message.channel.send(`> ✅ Déposé **${formatMoney(amount)}** en banque. (Banque : ${formatMoney(u.bank)})`);
  },
};
