import { topUsers, formatMoney } from "../../utils/EconomyStore.js";

export default {
  name: "rich",
  description: "Classement des membres les plus riches",
  aliases: ["baltop", "topmoney", "richest"],
  usage: "rich",
  category: "economy",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message) {
    const list = topUsers(10).filter(u => (u.balance + u.bank) > 0);
    if (!list.length) return message.channel.send("> ℹ️ Aucune richesse enregistrée.");

    const medals = ["🥇", "🥈", "🥉"];
    const lines = list.map((u, i) =>
      `${medals[i] || `**${i + 1}.**`} <@${u.id}> — ${formatMoney(u.balance + u.bank)} 💵 (niv. ${u.level})`
    );
    await message.channel.send(`> 💎 **Top richesse**\n\n${lines.join("\n")}`);
  },
};
