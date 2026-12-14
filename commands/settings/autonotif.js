import { getSelfConfig, setFlag } from "../../utils/SelfKit.js";

export default {
  name: "autonotif",
  description: "Mute automatiquement les nouveaux serveurs rejoints",
  usage: "autonotif [on|off]",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    if (sub !== "on" && sub !== "off") return message.channel.send(`> Auto-notif: ${getSelfConfig().flags.autonotif ? "on" : "off"}`);
    setFlag("autonotif", sub === "on");
    return message.channel.send(`> ✅ Auto-notif: ${sub}`);
  },
};
