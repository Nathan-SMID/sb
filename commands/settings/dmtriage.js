import { loadStore, saveStore } from "../../utils/SelfKit.js";

const FILE = "dmtriage.json";

export default {
  name: "dmtriage",
  description: "Configurer le triage automatique des MPs",
  usage: "dmtriage <on/off/message/accept/reject/autoaccept/info>",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    const data = loadStore(FILE, { enabled: false, mode: "autoaccept", message: "", trusted: [] });
    if (sub === "on" || sub === "off") {
      data.enabled = sub === "on";
      saveStore(FILE, data);
      return message.channel.send(`> ✅ Triage MP: ${sub}`);
    }
    if (sub === "info" || !sub) return message.channel.send(`> État: ${data.enabled ? "on" : "off"} · mode: \`${data.mode}\` · message: ${data.message || "aucun"}`);
    if (sub === "message") {
      data.message = args.slice(1).join(" ").trim();
      saveStore(FILE, data);
      return message.channel.send("> ✅ Message mis à jour.");
    }
    if (["accept", "reject", "autoaccept"].includes(sub)) {
      data.mode = sub;
      saveStore(FILE, data);
      return message.channel.send(`> ✅ Mode: \`${sub}\``);
    }
    return message.channel.send("> Usage: `dmtriage <on/off/message/accept/reject/autoaccept/info>`");
  },
};
