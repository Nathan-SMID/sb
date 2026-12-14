import { loadState, saveState } from "../../utils/AntiRaid.js";

export default {
  name: "antimassping",
  description: "Protection anti-mass ping (fenêtre 5s)",
  usage: "antimassping <on/off> [limit]",
  category: "antiraid",
  cooldown: 2,
  async execute(client, message, args) {
    const v = (args[0] || "").toLowerCase();
    if (!["on", "off"].includes(v)) return message.channel.send("> Usage: `antimassping <on/off> [limit]`");
    const s = loadState();
    s.antimassping = s.antimassping || {};
    s.antimassping.enabled = v === "on";
    if (args[1] && !isNaN(parseInt(args[1], 10))) s.antimassping.limit = parseInt(args[1], 10);
    saveState(s);
    return message.channel.send(`> mass ping: **${v}** (limite \`${s.antimassping.limit}\`/5s)`);
  },
};
