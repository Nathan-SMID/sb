import { loadState, saveState } from "../../utils/AntiRaid.js";

export default {
  name: "antilink",
  description: "Protection anti-lien",
  usage: "antilink <on/off/all/invite>",
  category: "antiraid",
  cooldown: 2,
  async execute(client, message, args) {
    const v = (args[0] || "").toLowerCase();
    if (!["on", "off", "all", "invite"].includes(v)) return message.channel.send("> Usage: `antilink <on/off/all/invite>`");
    const s = loadState();
    s.antilink = v === "on" ? "all" : v;
    saveState(s);
    return message.channel.send(`> antilink: **${s.antilink}**`);
  },
};
