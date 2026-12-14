import { loadStore, saveStore } from "../../utils/SelfKit.js";

const FILE = "selfreact.json";

export default {
  name: "selfreact",
  description: "Réagit automatiquement à TES propres messages (partout)",
  usage: "selfreact <emoji|off|on|status|remove>",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    const data = loadStore(FILE, { enabled: false, emoji: "✅" });
    if (sub === "status" || !sub) return message.channel.send(`> Self-react: ${data.enabled ? "on" : "off"} — \`${data.emoji}\``);
    if (sub === "on" || sub === "off") {
      data.enabled = sub === "on";
      saveStore(FILE, data);
      return message.channel.send(`> ✅ Self-react: ${sub}`);
    }
    if (sub === "remove") {
      saveStore(FILE, { enabled: false, emoji: "" });
      return message.channel.send("> ✅ Self-react supprimé.");
    }
    if (!args[0]) return message.channel.send("> Émoji manquant.");
    data.emoji = args[0];
    data.enabled = true;
    saveStore(FILE, data);
    return message.channel.send(`> ✅ Self-react: \`${args[0]}\``);
  },
};
