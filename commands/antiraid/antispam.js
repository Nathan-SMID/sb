import { loadState, saveState } from "../../utils/AntiRaid.js";

export default {
  name: "antispam",
  description: "Protection anti-spam",
  usage: "antispam <on/off> [max] [window]",
  category: "antiraid",
  cooldown: 2,
  async execute(client, message, args) {
    const v = (args[0] || "").toLowerCase();
    if (!["on", "off"].includes(v)) return message.channel.send("> Usage: `antispam <on/off> [max] [window]`");
    const s = loadState();
    s.antispam = s.antispam || {};
    s.antispam.enabled = v === "on";
    if (args[1] && !isNaN(parseInt(args[1], 10))) s.antispam.max = parseInt(args[1], 10);
    if (args[2] && !isNaN(parseInt(args[2], 10))) s.antispam.window = parseInt(args[2], 10);
    saveState(s);
    return message.channel.send(`> antispam: **${v}** (\`${s.antispam.max}\` msgs / \`${s.antispam.window}\`s)`);
  },
};
