import { cleanId, loadStore, saveStore } from "../../utils/SelfKit.js";

export default {
  name: "antibot",
  description: "Configure l'anti-bot et ses bots autorisés",
  usage: "antibot <on|off|allow|remove|list> [bot_id]",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    const data = loadStore("antibot.json", { enabled: false, allowed: [] });
    if (sub === "on" || sub === "off") {
      data.enabled = sub === "on";
      saveStore("antibot.json", data);
      return message.channel.send(`> ✅ Anti-bot: ${data.enabled ? "on" : "off"}`);
    }
    if (sub === "list" || !sub) {
      return message.channel.send(`> Anti-bot: ${data.enabled ? "on" : "off"}\n> Autorisés: ${data.allowed.map(id => `\`${id}\``).join(" ") || "aucun"}`);
    }
    const id = cleanId(args[1]);
    if (!id) return message.channel.send("> ID de bot manquant.");
    if (sub === "allow" && !data.allowed.includes(id)) data.allowed.push(id);
    if (sub === "remove") data.allowed = data.allowed.filter(entry => entry !== id);
    saveStore("antibot.json", data);
    return message.channel.send(`> ✅ \`${id}\` ${sub === "allow" ? "autorisé" : "retiré"}.`);
  },
};
