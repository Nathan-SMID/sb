import { loadState, saveState } from "../../utils/AntiRaid.js";

export default {
  name: "antieveryone",
  description: "Protection anti-@everyone/@here",
  usage: "antieveryone <on/off>",
  category: "antiraid",
  cooldown: 2,
  async execute(client, message, args) {
    const v = (args[0] || "").toLowerCase();
    if (!["on", "off"].includes(v)) return message.channel.send("> Usage: `antieveryone <on/off>`");
    const s = loadState();
    s.antieveryone = v === "on";
    saveState(s);
    return message.channel.send(`> anti-@everyone: **${v}**`);
  },
};
