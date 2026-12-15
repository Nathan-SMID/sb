import {
  getQuests,
  enrollQuest,
  startVideoSession,
  stopVideoSession,
  manualHint,
  questLabel,
  fmtSeconds,
  activeSessions,
} from "../../utils/QuestKit.js";

export default {
  name: "questauto",
  description: "Inscrit et déroule automatiquement les quêtes vidéo Discord",
  aliases: ["dquestauto", "autoquests"],
  usage: "questauto [all | enroll | stop <id> | <id>]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 10,

  async execute(client, message, args) {
    const sub = (args[0] || "all").toLowerCase();
    const channel = message.channel;

    if (sub === "stop") {
      const target = args[1];
      if (!target || target === "all") {
        const sessions = activeSessions();
        const ids = Object.keys(sessions);
        for (const id of ids) stopVideoSession(id);
        return channel.send(`> ⏹️ **${ids.length}** session(s) arrêtée(s).`);
      }
      stopVideoSession(target);
      return channel.send(`> ⏹️ Session \`${target}\` arrêtée.`);
    }

    let data;
    try {
      data = await getQuests(client);
    } catch (err) {
      return channel.send(`> ❌ Accès refusé (${err.message}).`);
    }

    if (!data.quests.length) return channel.send("> 📭 Aucune quête disponible.");

    const onlyEnroll = sub === "enroll";
    const wanted = onlyEnroll || sub === "all" ? null : args[0];
    const pool = wanted ? data.quests.filter((q) => q.id === wanted) : data.quests;

    if (!pool.length) return channel.send(`> ⚠️ Aucune quête ne correspond à \`${args[0]}\`.`);

    const report = [];
    const manual = [];

    for (const quest of pool) {
      if (quest.claimed) {
        report.push(`> ✅ \`${quest.id}\` déjà récupérée`);
        continue;
      }

      if (!quest.enrolled) {
        try {
          await enrollQuest(client, quest.id);
          report.push(`> 📝 \`${quest.id}\` inscrite (${questLabel(quest.type)})`);
        } catch (err) {
          report.push(`> ⚠️ \`${quest.id}\` inscription refusée : ${err.message}`);
          continue;
        }
      } else {
        report.push(`> 📝 \`${quest.id}\` déjà inscrite`);
      }

      if (onlyEnroll) continue;

      if (quest.type !== "WATCH_VIDEO") {
        const hint = manualHint(quest);
        if (hint) manual.push(`> 🔧 **${quest.name}** — ${hint}`);
        continue;
      }

      if (quest.completed) {
        report.push(`> ✅ \`${quest.id}\` déjà terminée — \`${client.prefix}questclaim\``);
        continue;
      }

      const session = startVideoSession(client, quest, async (event, payload) => {
        if (event === "error") {
          await channel
            .send(`> ❌ \`${payload.quest.id}\` progression interrompue (${payload.error.message}).`)
            .catch(() => null);
        }
        if (event === "done") {
          const claim = payload.claim || {};
          await channel
            .send(
              `> 🎬 \`${payload.quest.id}\` **${payload.quest.name}** — progression terminée.\n` +
                `> Récompense : ${claim.ok ? "récupérée ✅" : `à récupérer avec \`${client.prefix}questclaim\``}`
            )
            .catch(() => null);
        }
      });

      if (session) {
        report.push(
          `> ⏱️ \`${quest.id}\` lancée — ${fmtSeconds(session.lastTimestamp)}/${fmtSeconds(session.target)}`
        );
      } else {
        report.push(`> ⚠️ \`${quest.id}\` session déjà active`);
      }
    }

    const body =
      `> 🎯 **Quêtes Discord — traitement**\n` +
      report.join("\n") +
      (manual.length ? `\n> \n> **Actions manuelles requises :**\n${manual.join("\n")}` : "") +
      `\n> Arrêt : \`${client.prefix}questauto stop\` • Suivi : \`${client.prefix}quests\``;

    await channel.send(body.slice(0, 1950));
  },
};
