import { addXP, getUser, saveEconomy } from "../utils/EconomyStore.js";

// Cooldown anti-spam d'XP par utilisateur (en mémoire)
const lastGain = new Map();
const COOLDOWN = 60 * 1000; // 1 minute

export default {
  name: "messageCreate",
  once: false,

  execute: async (client, message) => {
    if (message.author.bot) return;
    if (!message.guild) return; // XP uniquement en serveur
    if (typeof message.content !== "string" || !message.content.trim()) return;
    if (message.content.length < 3) return;

    const id = message.author.id;
    const now = Date.now();
    const prev = lastGain.get(id) || 0;
    if (now - prev < COOLDOWN) return;
    lastGain.set(id, now);

    const before = getUser(id).level;
    const amount = 5 + Math.floor(Math.random() * 11); // 5-15 XP
    addXP(id, amount);
    const after = getUser(id).level;
    saveEconomy();

    if (after > before) {
      await message.channel
        .send(`> 🎉 <@${id}> passe au **niveau ${after}** !`)
        .catch(() => {});
    }
  },
};
