import { loadStore, saveStore } from "../../utils/SelfKit.js";

export default {
  name: "antijoins",
  description: "Quitte automatiquement les serveurs auxquels on vous ajoute",
  usage: "antijoins on <message>",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    if (sub === "off") {
      saveStore("antijoins.json", { enabled: false, message: "" });
      return message.channel.send("> ✅ antijoins off.");
    }
    if (sub !== "on") return message.channel.send("> Usage: `antijoins on <message>`");
    const text = args.slice(1).join(" ").trim();
    if (!text) return message.channel.send("> Message requis.");
    saveStore("antijoins.json", { enabled: true, message: text });
    return message.channel.send("> ✅ antijoins on.");
  },
};
