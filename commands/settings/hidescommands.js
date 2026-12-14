import { getSelfConfig, setFlag } from "../../utils/SelfKit.js";

export default {
  name: "hidescommands",
  description: "Force toutes tes réponses du bot officiel en ephemeral",
  usage: "hidescommands <on|off|status>",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    if (!["on", "off", "status"].includes(sub)) return message.channel.send("> Usage: `hidescommands <on|off|status>`");
    if (sub === "status") return message.channel.send(`> Réponses éphémères: ${getSelfConfig().flags.hidescommands ? "on" : "off"}`);
    setFlag("hidescommands", sub === "on");
    return message.channel.send(`> ✅ Réponses éphémères: ${sub}`);
  },
};
