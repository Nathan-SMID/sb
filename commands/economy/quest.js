import { getUser, saveEconomy, formatMoney } from "../../utils/EconomyStore.js";

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function buildQuests(u) {
  const total = u.balance + u.bank;
  return [
    {
      id: "cash",
      label: `Avoir ${formatMoney(1000)} au total`,
      done: total >= 1000,
      reward: 120,
    },
    {
      id: "cash5k",
      label: `Avoir ${formatMoney(5000)} au total`,
      done: total >= 5000,
      reward: 400,
    },
    {
      id: "level",
      label: "Atteindre le niveau 5",
      done: u.level >= 5,
      reward: 250,
    },
    {
      id: "bank",
      label: `Déposer ${formatMoney(500)} en banque`,
      done: u.bank >= 500,
      reward: 150,
    },
    {
      id: "rep",
      label: "Recevoir 2 points de réputation",
      done: u.rep >= 2,
      reward: 200,
    },
  ];
}

export default {
  name: "quest",
  description: "Quêtes journalières basées sur ta progression",
  aliases: ["quetes", "dailyquest"],
  usage: "quest [claim <id>]",
  category: "economy",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const u = getUser(message.author.id);
    const day = todayKey();

    if (!u.quests || u.quests.day !== day) {
      u.quests = { day, claimed: [] };
      saveEconomy();
    }

    const quests = buildQuests(u);
    const action = (args[0] || "").toLowerCase();

    if (action === "claim") {
      const id = (args[1] || "").toLowerCase();
      const quest = quests.find(q => q.id === id);
      if (!quest) return message.channel.send(`> ❌ Quête inconnue. IDs : ${quests.map(q => `\`${q.id}\``).join(", ")}`);
      if (!quest.done) return message.channel.send(`> ⏳ Quête pas encore accomplie : ${quest.label}.`);
      if (u.quests.claimed.includes(quest.id)) return message.channel.send("> ⚠️ Récompense déjà réclamée aujourd'hui.");

      u.quests.claimed.push(quest.id);
      u.balance += quest.reward;
      saveEconomy();

      return message.channel.send(
        `> ✅ **Quête validée** : ${quest.label}\n> +**${formatMoney(quest.reward)}**\n> Portefeuille : **${formatMoney(u.balance)}**`
      );
    }

    const lines = quests.map(q => {
      const state = u.quests.claimed.includes(q.id) ? "✅ réclamée" : q.done ? "🎁 prête" : "⏳ en cours";
      return `> \`${q.id}\` — ${q.label} — ${formatMoney(q.reward)} — ${state}`;
    });

    await message.channel.send(
      `> 📜 **Quêtes du ${day}**\n${lines.join("\n")}\n> \`${client.prefix}quest claim <id>\` pour encaisser.`
    );
  },
};
