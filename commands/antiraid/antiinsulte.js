import { loadState, saveState } from "../../utils/AntiRaid.js";

export default {
  name: "antiinsulte",
  description: "Mots interdits (add/remove/list)",
  usage: "antiinsulte [add/remove/list] [mot]",
  category: "antiraid",
  cooldown: 2,
  async execute(client, message, args) {
    const sub = (args[0] || "").toLowerCase();
    const s = loadState();
    s.antiinsulte = Array.isArray(s.antiinsulte) ? s.antiinsulte : [];
    if (sub === "add") {
      const w = args.slice(1).join(" ").trim().toLowerCase();
      if (!w) return message.channel.send("> Usage: `antiinsulte add <mot>`");
      if (!s.antiinsulte.includes(w)) s.antiinsulte.push(w);
      saveState(s);
      return message.channel.send(`> ✅ Mot ajouté: \`${w}\``);
    }
    if (sub === "remove" || sub === "rm" || sub === "del") {
      const w = args.slice(1).join(" ").trim().toLowerCase();
      s.antiinsulte = s.antiinsulte.filter(x => x !== w);
      saveState(s);
      return message.channel.send(`> 🗑️ Mot retiré: \`${w}\``);
    }
    if (sub === "list") {
      return message.channel.send(s.antiinsulte.length ? "> Mots: " + s.antiinsulte.map(w => `\`${w}\``).join(", ") : "> Aucun mot interdit.");
    }
    return message.channel.send("> Usage: `antiinsulte add|remove|list <mot>`");
  },
};
