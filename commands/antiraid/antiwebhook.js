import { loadState, saveState } from "../../utils/AntiRaid.js";

export default {
  name: "antiwebhook",
  description: "Surveillance des webhooks",
  usage: "antiwebhook <on/off>",
  category: "antiraid",
  cooldown: 2,
  async execute(client, message, args) {
    const v = (args[0] || "").toLowerCase();
    if (!["on", "off"].includes(v)) return message.channel.send("> Usage: `antiwebhook <on/off>`");
    const s = loadState();
    s.antiwebhook = v === "on";
    saveState(s);
    return message.channel.send(`> antiwebhook: **${v}**`);
  },
};
