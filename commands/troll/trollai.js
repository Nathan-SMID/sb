import { loadTroll, saveTroll } from "../../utils/TrollKit.js";

export default {
  name: "trollai",
  description: "Configure une IA troll (MP/groupes/mentions)",
  usage: "trollai <on|off|status|agressivite <n>|mp <on|off>|groupe <on|off>|server <on|off>|channel <on|off>|ignore <on|off>>",
  category: "troll",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const data = loadTroll();
    if (!data.trollai) data.trollai = { enabled: false, aggressiveness: 1, mp: true, group: true, server: false, channel: false, ignoreBots: true };
    const sub = String(args[0] || "status").toLowerCase();

    if (sub === "status") {
      const t = data.trollai;
      return message.channel.send(
        `> trollai: ${t.enabled ? "on" : "off"} | aggro: ${t.aggressiveness} | mp:${t.mp} group:${t.group} server:${t.server} channel:${t.channel} ignoreBots:${t.ignoreBots}`
      );
    }
    if (sub === "on") { data.trollai.enabled = true; saveTroll(data); return message.channel.send("> ✅ trollai activé."); }
    if (sub === "off") { data.trollai.enabled = false; saveTroll(data); return message.channel.send("> ✅ trollai désactivé."); }
    if (sub === "agressivite" || sub === "aggro") {
      const n = parseInt(args[1], 10);
      if (!Number.isFinite(n) || n < 1 || n > 5) return message.channel.send("> Usage: `trollai agressivite <1-5>`");
      data.trollai.aggressiveness = n; saveTroll(data); return message.channel.send(`> ✅ Agressivité: ${n}`);
    }
    const boolKey = { mp: "mp", groupe: "group", group: "group", server: "server", channel: "channel", ignore: "ignoreBots" };
    if (boolKey[sub]) {
      const val = String(args[1] || "").toLowerCase() === "on";
      data.trollai[boolKey[sub]] = val; saveTroll(data);
      return message.channel.send(`> ✅ ${sub}: ${val ? "on" : "off"}`);
    }
    return message.channel.send("> Usage: `trollai on|off|status|agressivite <n>|mp|groupe|server|channel|ignore <on|off>`");
  },
};
