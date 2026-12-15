import { api, normalizeQuest, findTargetSeconds, questStore, saveQuestStore } from "../../utils/QuestKit.js";

export default {
  name: "questscan",
  description: "Récupère les quêtes Discord et enregistre la réponse brute pour diagnostic",
  aliases: ["dquestscan", "scanquests"],
  usage: "questscan",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 12,

  async execute(client, message) {
    let raw;
    try {
      raw = await api(client, "GET", "/quests/@me");
    } catch (err) {
      return message.channel.send(`> ❌ Scan impossible (${err.message}).`);
    }

    const store = questStore();
    store.scan = { at: new Date().toISOString(), raw };
    saveQuestStore(store);

    const list = Array.isArray(raw?.quests) ? raw.quests : [];
    const lines = list.slice(0, 8).map((q) => {
      const n = normalizeQuest(q);
      const keys = Object.keys(q?.config?.task_config || q?.task_config || {}).slice(0, 6).join(", ");
      return `> • \`${n.id}\` **${n.name}** — type ${n.type} • cible ${findTargetSeconds(q) ?? "?"}s\n>    champs: ${keys || "?"}`;
    });

    await message.channel.send(
      (
        `> 🔎 **Scan quêtes** — ${new Date().toLocaleString("fr-FR")}\n` +
        `> Clés racine : ${Object.keys(raw || {}).join(", ") || "aucune"}\n` +
        `> Quêtes reçues : ${list.length}\n` +
        (lines.join("\n") || "> *Aucune entrée dans quests[]*") +
        `\n> Brut enregistré dans \`data/quests.json\` (clé \`scan\`).`
      ).slice(0, 1950)
    );
  },
};
