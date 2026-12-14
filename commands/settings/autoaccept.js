import { cleanId, durationMs, loadStore, saveStore } from "../../utils/SelfKit.js";

export default {
  name: "autoaccept",
  description: "Auto accept les demandes d'amis",
  usage: "autoaccept <on|off|whitelist|blacklist|delay|show>",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    const data = loadStore("autoaccept.json", { enabled: false, whitelist: [], blacklist: [], delay: 0 });
    if (sub === "on" || sub === "off") {
      data.enabled = sub === "on";
      saveStore("autoaccept.json", data);
      return message.channel.send(`> ✅ Auto accept: ${data.enabled ? "on" : "off"}`);
    }
    if (sub === "show" || !sub) {
      return message.channel.send(`> État: ${data.enabled ? "on" : "off"} · délai: ${data.delay}s\n> Whitelist: ${data.whitelist.join(", ") || "aucune"}\n> Blacklist: ${data.blacklist.join(", ") || "aucune"}`);
    }
    if (sub === "delay") {
      data.delay = Math.max(Math.round(durationMs(args[1]) / 1000) || 0, 0);
      saveStore("autoaccept.json", data);
      return message.channel.send(`> ✅ Délai: ${data.delay}s`);
    }
    const id = cleanId(args[1]);
    if (!id) return message.channel.send("> ID manquant.");
    if (sub === "whitelist") {
      data.whitelist = [...new Set([...data.whitelist, id])].slice(0, 200);
      data.blacklist = data.blacklist.filter(entry => entry !== id);
    } else if (sub === "blacklist") {
      data.blacklist = [...new Set([...data.blacklist, id])].slice(0, 200);
      data.whitelist = data.whitelist.filter(entry => entry !== id);
    } else return message.channel.send("> Usage: `autoaccept <on|off|whitelist|blacklist|delay|show>`");
    saveStore("autoaccept.json", data);
    return message.channel.send(`> ✅ \`${id}\` ajouté.`);
  },
};
