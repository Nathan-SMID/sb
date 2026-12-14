import { loadState, saveState } from "../../utils/AntiRaid.js";

export default {
  name: "antimassmention",
  description: "Protection anti-mass mention",
  usage: "antimassmention <on/off> [limit]",
  category: "antiraid",
  cooldown: 2,
  async execute(client, message, args) {
    const v = (args[0] || "").toLowerCase();
    if (!["on", "off"].includes(v)) return message.channel.send("> Usage: `antimassmention <on/off> [limit]`");
    const s = loadState();
    s.antimassmention = s.antimassmention || {};
    s.antimassmention.enabled = v === "on";
    if (args[1] && !isNaN(parseInt(args[1], 10))) s.antimassmention.limit = parseInt(args[1], 10);
    saveState(s);
    return message.channel.send(`> mass mention: **${v}** (limite \`${s.antimassmention.limit}\`)`);
  },
};
