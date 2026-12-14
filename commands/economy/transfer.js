import { getUser, saveEconomy, formatMoney } from "../../utils/EconomyStore.js";

export default {
  name: "transfer",
  description: "Transfère de l'argent à un membre",
  aliases: ["pay", "give"],
  usage: "transfer <@membre> <montant>",
  category: "economy",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const target = message.mentions?.users?.first();
    if (!target) return message.channel.send(`> ❌ Mentionne un membre : \`${client.prefix}transfer @membre 100\``);
    if (target.id === message.author.id) return message.channel.send("> ❌ Tu ne peux pas te payer toi-même.");

    const amount = parseInt(args.find(a => /^\d+$/.test(a)) || "", 10);
    if (isNaN(amount) || amount <= 0) return message.channel.send("> ❌ Montant invalide.");

    const from = getUser(message.author.id);
    if (from.balance < amount) return message.channel.send(`> ❌ Fonds insuffisants (${formatMoney(from.balance)}).`);

    const to = getUser(target.id);
    from.balance -= amount;
    to.balance += amount;
    saveEconomy();

    await message.channel.send(`> 💸 **${formatMoney(amount)}** envoyé à ${target.tag ?? target.username}.`);
  },
};
