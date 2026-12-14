import { loadState, saveState } from "../../utils/AntiRaid.js";

export default {
  name: "antiinvite",
  description: "Bloque les invitations Discord",
  aliases: ["antiinvites", "noinvite"],
  usage: "antiinvite <on|off>",
  category: "antiraid",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const v = (args[0] || "").toLowerCase();
    if (!["on", "off", "enable", "disable"].includes(v)) {
      const s = loadState();
      return message.channel.send(`> 🛡️ Anti-invite : **${s.antilink === "invite" || s.antilink === "all" ? "activé" : "désactivé"}**\n> Usage : \`${client.prefix}antiinvite on|off\``);
    }

    const s = loadState();
    const on = v === "on" || v === "enable";
    s.antilink = on ? "invite" : "off";
    saveState(s);
    await message.channel.send(`> 🛡️ Anti-invite **${on ? "activé" : "désactivé"}**.`);
  },
};
