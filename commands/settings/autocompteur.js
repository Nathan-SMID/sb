import { cleanId, loadStore, saveStore } from "../../utils/SelfKit.js";

const FILE = "autocompteur.json";

export default {
  name: "autocompteur",
  description: "Configure des salons compteur auto (+1)",
  usage: "autocompteur <add|list|on|off|remove> [#salon|here|all]",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    const data = loadStore(FILE, { channels: [], enabled: true });
    const raw = String(args[1] || "").toLowerCase();
    const id = raw === "here" || !raw ? message.channel.id : cleanId(args[1]);
    if (sub === "list" || !sub) return message.channel.send(`> ${data.enabled ? "on" : "off"} — ${data.channels.map(value => `<#${value}>`).join(" ") || "aucun"}`);
    if (sub === "on" || sub === "off") {
      data.enabled = sub === "on";
      saveStore(FILE, data);
      return message.channel.send(`> ✅ Compteur: ${sub}`);
    }
    if (sub === "add") {
      if (!data.channels.includes(id)) data.channels.push(id);
      data.channels = data.channels.slice(0, 100);
    } else if (sub === "remove") {
      data.channels = raw === "all" ? [] : data.channels.filter(value => value !== id);
    } else return message.channel.send("> Usage: `autocompteur <add|list|on|off|remove> [#salon|here|all]`");
    saveStore(FILE, data);
    return message.channel.send("> ✅ Liste mise à jour.");
  },
};
