import { loadRpcs, saveRpcs, loadRotate, saveRotate, loadMulti, saveMulti } from "../../utils/RpcPresets.js";

export default {
  name: "removerpc",
  description: "Supprimer un RPC",
  usage: "removerpc <nom> | removerpc all",
  category: "rpcs",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    const name = args.join(" ").trim();
    if (!name) return message.channel.send("> Usage: `removerpc <nom> | removerpc all`");

    try {
      const data = loadRpcs();
      if (name.toLowerCase() === "all") {
        data.presets = [];
        data.active = null;
        saveRpcs(data);
        return message.channel.send("> ✅ Tous les RPC supprimés.");
      }

      const before = data.presets.length;
      data.presets = data.presets.filter(p => p.name.toLowerCase() !== name.toLowerCase());
      if (data.active?.toLowerCase() === name.toLowerCase()) data.active = null;
      if (before === data.presets.length) return message.channel.send("> RPC introuvable.");
      saveRpcs(data);

      for (const [load, save] of [[loadRotate, saveRotate], [loadMulti, saveMulti]]) {
        const rotations = load();
        let changed = false;
        for (const entry of rotations.presets) {
          const filtered = entry.names.filter(n => n.toLowerCase() !== name.toLowerCase());
          if (filtered.length !== entry.names.length) {
            entry.names = filtered;
            changed = true;
          }
        }
        if (changed) save(rotations);
      }

      return message.channel.send(`> ✅ RPC \`${name}\` supprimé.`);
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
