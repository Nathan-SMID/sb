import {
  loadMulti,
  saveMulti,
  addRotation,
  activateRotation,
  removeRotation,
  stopAllRotations,
  formatRotations,
} from "../../utils/RpcPresets.js";

function parseEntries(args) {
  const intervalToken = args.find(token => /^\d+$/.test(token));
  const interval = intervalToken ? parseInt(intervalToken, 10) : 30;
  const names = args.filter(token => !/^\d+$/.test(token));
  return { names, interval };
}

export default {
  name: "multirpc",
  description: "Gérer des presets Multi RPC",
  usage: "multirpc <create|set|list|order|move|delete|off> ...",
  category: "rpcs",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 5,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    try {
      if (sub === "list" || !sub) return message.channel.send(formatRotations());

      if (sub === "create") {
        const name = args[1];
        const { names, interval } = parseEntries(args.slice(2));
        if (!name || !names.length) return message.channel.send("> Usage: `multirpc create <nom> <preset1> <preset2>... [intervalle_sec]`");
        addRotation("multi", name, names, interval);
        return message.channel.send(`> ✅ Multi RPC \`${name}\` créé (${names.length} presets, ${interval}s).`);
      }

      if (sub === "set") {
        const name = args.slice(1).join(" ").trim();
        if (!name) return message.channel.send("> Usage: `multirpc set <nom>`");
        const ok = activateRotation("multi", name, client);
        if (!ok) return message.channel.send("> Preset Multi RPC introuvable.");
        return message.channel.send(`> ✅ Multi RPC \`${name}\` activé.`);
      }

      if (sub === "order") {
        const name = args[1];
        const { names } = parseEntries(args.slice(2));
        const data = loadMulti();
        const entry = data.presets.find(p => p.name.toLowerCase() === String(name).toLowerCase());
        if (!entry || !names.length) return message.channel.send("> Usage: `multirpc order <nom> <preset1> <preset2>...`");
        entry.names = names.slice(0, 10);
        saveMulti(data);
        return message.channel.send(`> ✅ Ordre de \`${entry.name}\` mis à jour.`);
      }

      if (sub === "move") {
        const name = args[1];
        const from = parseInt(args[2], 10) - 1;
        const to = parseInt(args[3], 10) - 1;
        const data = loadMulti();
        const entry = data.presets.find(p => p.name.toLowerCase() === String(name).toLowerCase());
        if (!entry || from < 0 || to < 0 || from >= entry.names.length || to >= entry.names.length) return message.channel.send("> Usage: `multirpc move <nom> <from> <to>`");
        const [item] = entry.names.splice(from, 1);
        entry.names.splice(to, 0, item);
        saveMulti(data);
        return message.channel.send(`> ✅ Déplacé de ${from + 1} vers ${to + 1}.`);
      }

      if (sub === "delete") {
        const name = args.slice(1).join(" ").trim();
        if (!name) return message.channel.send("> Usage: `multirpc delete <nom>`");
        const ok = removeRotation("multi", name);
        return message.channel.send(ok ? `> ✅ \`${name}\` supprimé.` : "> Preset introuvable.");
      }

      if (sub === "off") {
        stopAllRotations();
        const data = loadMulti();
        data.active = null;
        saveMulti(data);
        return message.channel.send("> ✅ Multi RPC désactivé.");
      }

      return message.channel.send("> Usage: `multirpc <create|set|list|order|move|delete|off> ...`");
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
