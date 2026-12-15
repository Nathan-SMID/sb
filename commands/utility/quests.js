import {
  getQuests,
  questLabel,
  fmtSeconds,
  questStore,
  saveQuestStore,
  activeSessions,
} from "../../utils/QuestKit.js";

export default {
  name: "quests",
  description: "Liste tes quêtes Discord (progression, type, échéance)",
  aliases: ["dquests", "questlist"],
  usage: "quests",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 8,

  async execute(client, message) {
    let data;
    try {
      data = await getQuests(client);
    } catch (err) {
      return message.channel.send(`> ❌ Récupération impossible (${err.message}).`);
    }

    if (!data.quests.length) {
      return message.channel.send("> 📭 **Aucune quête disponible** sur ce compte pour le moment.");
    }

    const sessions = activeSessions();
    const lines = data.quests.slice(0, 10).map((q) => {
      const state = q.claimed ? "récupérée" : q.completed ? "terminée" : q.enrolled ? "en cours" : "à inscrire";
      const prog = q.targetSeconds
        ? ` • ${fmtSeconds(q.progressSeconds)}/${fmtSeconds(q.targetSeconds)}`
        : "";
      const live = sessions[q.id] ? " • ⏱️ auto" : "";
      return `> \`${q.id}\` **${q.name}**\n>    ${questLabel(q.type)} • ${state}${prog}${live}`;
    });

    const body =
      `> 🎯 **Quêtes Discord** (${data.quests.length})\n` +
      lines.join("\n") +
      `\n> Automatique : \`${client.prefix}questauto\` • Inscription : \`${client.prefix}questauto enroll\``;

    await message.channel.send(body.slice(0, 1950));
  },
};
