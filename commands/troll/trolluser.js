import { cleanId } from "../../utils/SelfKit.js";
import { loadTroll, saveTroll } from "../../utils/TrollKit.js";

export default {
  name: "trolluser",
  description: "Répète les messages d'un utilisateur selon une portée",
  usage: "trolluser <membre> [global|mp|server|channel|status] [on|off] [ID] | trolluser list",
  category: "troll",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    if (String(args[0] || "").toLowerCase() === "list") {
      const data = loadTroll();
      const entries = Object.entries(data.trollusers || {});
      if (!entries.length) return message.channel.send("> Aucun trolluser.");
      const lines = entries.slice(0, 25).map(([id, v]) => `> <@${id}> — ${JSON.stringify(v).slice(0, 120)}`);
      return message.channel.send(lines.join("\n"));
    }

    const uid = message.mentions?.users?.first()?.id || cleanId(args[0]);
    if (!uid) return message.channel.send("> Usage: `trolluser <membre> [global|mp|server|channel|status] [on|off] [ID]`");
    const data = loadTroll();
    if (!data.trollusers) data.trollusers = {};
    if (!data.trollusers[uid]) data.trollusers[uid] = { global: false, mp: false, serverIds: [], channelIds: [] };

    const mode = String(args[1] || "status").toLowerCase();
    const val = String(args[2] || "on").toLowerCase() === "on";
    const extra = cleanId(args[3]) || message.guild?.id || message.channel.id;

    if (mode === "status") {
      return message.channel.send(`> <@${uid}> — \`${JSON.stringify(data.trollusers[uid])}\``);
    }
    if (mode === "global") data.trollusers[uid].global = val;
    else if (mode === "mp") data.trollusers[uid].mp = val;
    else if (mode === "server") {
      const list = new Set(data.trollusers[uid].serverIds || []);
      if (val) list.add(extra); else list.delete(extra);
      data.trollusers[uid].serverIds = [...list];
    } else if (mode === "channel") {
      const list = new Set(data.trollusers[uid].channelIds || []);
      if (val) list.add(extra); else list.delete(extra);
      data.trollusers[uid].channelIds = [...list];
    } else {
      return message.channel.send("> Mode: global|mp|server|channel|status");
    }
    saveTroll(data);
    return message.channel.send(`> ✅ trolluser <@${uid}> mis à jour.`);
  },
};
