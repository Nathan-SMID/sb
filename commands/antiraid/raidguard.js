import { loadState, saveState } from "../../utils/AntiRaid.js";

export default {
  name: "raidguard",
  description: "Garde anti-raid rapide (everyone + mass-ping + invitations)",
  aliases: ["guard", "antiraidquick"],
  usage: "raidguard <on|off>",
  category: "antiraid",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const v = (args[0] || "").toLowerCase();
    const s = loadState();
    const on = v === "on" || v === "enable";

    if (!["on", "enable", "off", "disable"].includes(v)) {
      return message.channel.send(`> 🚨 Raidguard : \`${client.prefix}raidguard on\` ou \`off\``);
    }

    s.antieveryone = on;
    s.antilink = on ? "invite" : "off";
    s.antimassping = { enabled: on, limit: 5 };
    saveState(s);

    await message.channel.send(`> 🚨 **Raidguard ${on ? "activé" : "désactivé"}.**`);
  },
};
