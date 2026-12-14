import { loadState, saveState } from "../../utils/AntiRaid.js";

export default {
  name: "antiraid",
  description: "Active/désactive les protections anti-raid",
  aliases: ["raidmode", "protections"],
  usage: "antiraid [on|off|status]",
  category: "antiraid",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const v = (args[0] || "status").toLowerCase();
    const s = loadState();

    if (v === "on" || v === "enable") {
      s.antieveryone = true;
      s.antilink = "invite";
      s.antimassmention = { enabled: true, limit: 5 };
      s.antimassping = { enabled: true, limit: 5 };
      s.antispam = { enabled: true, window: 5, max: 5 };
      saveState(s);
      return message.channel.send("> 🚨 **Anti-raid activé** (everyone, liens-invite, mass-mention, mass-ping, spam).");
    }

    if (v === "off" || v === "disable") {
      s.antieveryone = false;
      s.antilink = "off";
      s.antimassmention = { enabled: false, limit: 5 };
      s.antimassping = { enabled: false, limit: 5 };
      s.antispam = { enabled: false, window: 5, max: 5 };
      saveState(s);
      return message.channel.send("> 🛡️ **Anti-raid désactivé.**");
    }

    const mm = s.antimassmention || {};
    const mp = s.antimassping || {};
    const sp = s.antispam || {};
    await message.channel.send(
      `> 🚨 **Statut anti-raid**\n` +
        `> @everyone : ${s.antieveryone ? "✅" : "❌"}\n` +
        `> Anti-lien : ${s.antilink || "off"}\n` +
        `> Mass-mention : ${mm.enabled ? `✅ (${mm.limit})` : "❌"}\n` +
        `> Mass-ping : ${mp.enabled ? `✅ (${mp.limit})` : "❌"}\n` +
        `> Anti-spam : ${sp.enabled ? `✅ (${sp.max}/${sp.window}s)` : "❌"}`
    );
  },
};
