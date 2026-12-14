import { applyBoostSlot, cleanId, getBoostSlots } from "../../utils/ServerKit.js";

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

export default {
  name: "boost",
  description: "Utilise un emplacement Nitro disponible sur un serveur",
  usage: "boost <ID_SERVEUR> [nombre|all] | boost status",
  category: "server",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 10,

  async execute(client, message, args) {
    try {
      if (String(args[0] || "").toLowerCase() === "status") {
        const slots = await getBoostSlots(client);
        return message.channel.send(`> ${slots.length} emplacement(s) — ${slots.filter(s => !s.guildId).length} disponible(s)`);
      }
      const guildId = cleanId(args[0]);
      if (!guildId) return message.channel.send("> Usage: `boost <ID_SERVEUR> [nombre|all] | boost status`");
      const slots = await getBoostSlots(client);
      const available = slots.filter(slot => !slot.guildId && (!slot.cooldownEndsAt || new Date(slot.cooldownEndsAt).getTime() <= Date.now()));
      const requested = String(args[1] || "1").toLowerCase() === "all" ? available.length : Math.max(1, parseInt(args[1], 10) || 1);
      const targets = available.slice(0, Math.min(requested, 50));
      if (!targets.length) return message.channel.send("> Aucun emplacement disponible.");
      let done = 0;
      for (const slot of targets) {
        try { await applyBoostSlot(client, slot.id, guildId); done++; } catch (e) {}
        await sleep(500);
      }
      return message.channel.send(`> ✅ ${done}/${targets.length} boost(s) appliqué(s) sur \`${guildId}\`.`);
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
