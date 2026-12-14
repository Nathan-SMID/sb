import { cleanId, loadStore, saveStore } from "../../utils/SelfKit.js";

const FILE = "autogw.json";

export default {
  name: "autogw",
  description: "Configure l'auto-participation aux giveaways sur tous les serveurs",
  usage: "autogw | autogw on | autogw off | autogw status | autogw ignore <salon> | autogw unignore <salon|all> | autogw ignores",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    const data = loadStore(FILE, { enabled: false, ignored: [] });
    if (sub === "on" || sub === "off" || !sub) {
      data.enabled = sub !== "off";
      saveStore(FILE, data);
      return message.channel.send(`> ✅ Giveways auto: ${data.enabled ? "on" : "off"}`);
    }
    if (sub === "status") return message.channel.send(`> État: ${data.enabled ? "on" : "off"} · ${data.ignored.length} salon(s) ignoré(s)`);
    if (sub === "ignores") return message.channel.send(data.ignored.length ? `> ${data.ignored.map(id => `<#${id}>`).join(" ")}` : "> Aucun salon ignoré.");
    if (sub === "ignore") {
      const id = cleanId(args[1]) || message.channel.id;
      if (!data.ignored.includes(id)) data.ignored.push(id);
      saveStore(FILE, data);
      return message.channel.send(`> ✅ <#${id}> ignoré.`);
    }
    if (sub === "unignore") {
      const raw = String(args[1] || "").toLowerCase();
      data.ignored = raw === "all" ? [] : data.ignored.filter(id => id !== cleanId(args[1]));
      saveStore(FILE, data);
      return message.channel.send("> ✅ Liste mise à jour.");
    }
    return message.channel.send("> Usage: `autogw <on|off|status|ignore|unignore|ignores>`");
  },
};
