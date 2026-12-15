import { getQuests, claimQuest, fmtSeconds } from "../../utils/QuestKit.js";

export default {
  name: "questclaim",
  description: "Récupère les récompenses des quêtes Discord terminées",
  aliases: ["dquestclaim", "claimquests"],
  usage: "questclaim [id]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 10,

  async execute(client, message, args) {
    let data;
    try {
      data = await getQuests(client);
    } catch (err) {
      return message.channel.send(`> ❌ Accès refusé (${err.message}).`);
    }

    if (!data.quests.length) return message.channel.send("> 📭 Aucune quête disponible.");

    const target = args[0];
    const pool = target ? data.quests.filter((q) => q.id === target) : data.quests;

    if (!pool.length) return message.channel.send(`> ⚠️ Quête \`${target}\` introuvable.`);

    const lines = [];
    for (const quest of pool) {
      if (quest.claimed) {
        lines.push(`> ✅ \`${quest.id}\` **${quest.name}** — déjà récupérée`);
        continue;
      }
      if (!quest.completed) {
        const prog = quest.targetSeconds
          ? `${fmtSeconds(quest.progressSeconds)}/${fmtSeconds(quest.targetSeconds)}`
          : "non renseignée";
        lines.push(`> ⏳ \`${quest.id}\` **${quest.name}** — pas terminée (${prog})`);
        continue;
      }

      const result = await claimQuest(client, quest.id);
      lines.push(
        result.ok
          ? `> 🎁 \`${quest.id}\` **${quest.name}** — récompense récupérée`
          : `> ❌ \`${quest.id}\` **${quest.name}** — refus (${result.error})`
      );
    }

    await message.channel.send(
      `> 🎁 **Récompenses**\n${lines.join("\n")}`.slice(0, 1950)
    );
  },
};
