import { loadState, saveState } from "../../utils/AntiRaid.js";

export default {
  name: "antimention",
  description: "Limite les mentions de masse",
  aliases: ["antimassmention2", "mentionguard"],
  usage: "antimention <on|off|limit N>",
  category: "antiraid",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const s = loadState();
    const mm = s.antimassmention || { enabled: false, limit: 5 };
    const a0 = (args[0] || "").toLowerCase();

    if (a0 === "on" || a0 === "enable") {
      mm.enabled = true;
      s.antimassmention = mm;
      saveState(s);
      return message.channel.send(`> 🛡️ Anti-mention activé (limite ${mm.limit}).`);
    }
    if (a0 === "off" || a0 === "disable") {
      mm.enabled = false;
      s.antimassmention = mm;
      saveState(s);
      return message.channel.send("> 🛡️ Anti-mention désactivé.");
    }
    if (a0 === "limit") {
      const n = parseInt(args[1], 10);
      if (isNaN(n) || n < 1) return message.channel.send("> ❌ Limite invalide.");
      mm.limit = n;
      mm.enabled = true;
      s.antimassmention = mm;
      saveState(s);
      return message.channel.send(`> 🛡️ Limite anti-mention fixée à **${n}**.`);
    }

    await message.channel.send(
      `> 🛡️ **Anti-mention** : ${mm.enabled ? "activé" : "désactivé"} (limite ${mm.limit})\n` +
        `> \`${client.prefix}antimention on|off|limit <n>\``
    );
  },
};
