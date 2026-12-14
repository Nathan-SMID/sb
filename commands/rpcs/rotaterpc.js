import {
  formatRotations,
  addRotation,
  activateRotation,
  stopAllRotations,
  loadRotate,
  saveRotate,
} from "../../utils/RpcPresets.js";

function parseEntries(args) {
  const intervalToken = args.find(token => /^\d+$/.test(token));
  const interval = intervalToken ? parseInt(intervalToken, 10) : 30;
  const names = args.filter(token => !/^\d+$/.test(token));
  return { names, interval };
}

export default {
  name: "rotaterpc",
  description: "Gérer les rotations RPC",
  usage: "rotaterpc <list|set|create|off> ...",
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
        if (!name || !names.length) return message.channel.send("> Usage: `rotaterpc create <nom> <preset1> <preset2>... [intervalle_sec]`");
        addRotation("rotate", name, names, interval);
        return message.channel.send(`> ✅ Rotation \`${name}\` créée (${names.length} presets, ${interval}s).`);
      }

      if (sub === "set") {
        const name = args.slice(1).join(" ").trim();
        if (!name) return message.channel.send("> Usage: `rotaterpc set <nom>`");
        const ok = activateRotation("rotate", name, client);
        if (!ok) return message.channel.send("> Rotation introuvable.");
        return message.channel.send(`> ✅ Rotation \`${name}\` activée.`);
      }

      if (sub === "off") {
        stopAllRotations();
        const data = loadRotate();
        data.active = null;
        saveRotate(data);
        return message.channel.send("> ✅ Rotations désactivées.");
      }

      return message.channel.send("> Usage: `rotaterpc <list|set|create|off> ...`");
    } catch (e) {
      return message.channel.send(`> ❌ ${e.message}`);
    }
  },
};
