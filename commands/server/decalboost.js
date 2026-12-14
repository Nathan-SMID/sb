import { applyBoostSlot, cleanId, getBoostSlots, readJson, writeJson } from "../../utils/ServerKit.js";

const FILE = "boost-moves.json";
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function load() {
  const data = readJson(FILE, { pending: [] });
  return { pending: Array.isArray(data.pending) ? data.pending : [] };
}

function save(data) {
  return writeJson(FILE, data);
}

function ready(slot) {
  return !slot.cooldownEndsAt || new Date(slot.cooldownEndsAt).getTime() <= Date.now();
}

export default {
  name: "decalboost",
  description: "Déplace un boost Nitro vers un autre serveur après son cooldown",
  usage: "decalboost <ID_SOURCE> <ID_CIBLE> [nombre|all] | decalboost status | decalboost <cancel|retry> <ID_SLOT|all>",
  category: "server",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 10,

  async execute(client, message, args) {
    try {
      const sub = String(args[0] || "").toLowerCase();
      if (sub === "status") {
        const data = load();
        if (!data.pending.length) return message.channel.send("> Aucun déplacement en attente.");
        return message.channel.send(data.pending.map(item => `> \`${item.slotId}\` — ${item.from} → ${item.to}${ready(item) ? " — prêt" : " — cooldown"}`).join("\n"));
      }

      if (sub === "cancel") {
        const target = args[1];
        const data = load();
        const before = data.pending.length;
        data.pending = String(target || "").toLowerCase() === "all" ? [] : data.pending.filter(item => item.slotId !== target);
        save(data);
        return message.channel.send(`> ✅ ${before - data.pending.length} déplacement(s) annulé(s).`);
      }

      if (sub === "retry") {
        const target = args[1];
        const slots = await getBoostSlots(client);
        const data = load();
        const queue = String(target || "").toLowerCase() === "all" ? data.pending : data.pending.filter(item => item.slotId === target);
        let done = 0;
        for (const item of queue.slice(0, 50)) {
          const slot = slots.find(candidate => candidate.id === item.slotId);
          if (!slot || !ready(slot)) continue;
          try { await applyBoostSlot(client, item.slotId, item.to); done++; data.pending = data.pending.filter(p => p.slotId !== item.slotId); } catch (e) {}
          await sleep(500);
        }
        save(data);
        return message.channel.send(`> ✅ ${done} déplacement(s) effectué(s).`);
      }

      const from = cleanId(args[0]);
      const to = cleanId(args[1]);
      if (!from || !to) return message.channel.send(`> Usage: \`${client.prefix}decalboost <ID_SOURCE> <ID_CIBLE> [nombre|all]\``);
      const slots = (await getBoostSlots(client)).filter(slot => slot.guildId === from);
      const requested = String(args[2] || "1").toLowerCase() === "all" ? slots.length : Math.max(1, parseInt(args[2], 10) || 1);
      const data = load();
      let queued = 0;
      for (const slot of slots.slice(0, Math.min(requested, 50))) {
        if (data.pending.some(item => item.slotId === slot.id)) continue;
        data.pending.push({ slotId: slot.id, from, to, createdAt: new Date().toISOString() });
        queued++;
      }
      save(data);
      return message.channel.send(`> ✅ ${queued} déplacement(s) enregistré(s) vers \`${to}\`. \`decalboost status\` pour suivre.`);
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
